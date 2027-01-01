/**
 * Automation health — "which of my tasks need attention?"
 *
 * A score is a summary, and a summary is a **claim**. This project's whole
 * failure mode is a confident lie, so three rules shape everything here:
 *
 *  1. **Score only what can be evidenced.** Every signal names the field it was
 *     derived from, and that evidence travels to the UI beside the number. A
 *     task is never "unhealthy because the model says so".
 *  2. **Absence of evidence is `unknown`, never `ok`.** Silence is the easiest
 *     thing in the world to mistake for health, and here it would be wrong at
 *     dashboard scale — see the platform note below.
 *  3. **The number ranks; it does not grade.** Each signal carries a fixed
 *     weight and the score is 100 minus their sum. Its job is to sort 352 tasks
 *     worst-first, which needs a scalar. It is not a percentage of anything and
 *     the UI never shows it alone.
 *
 * ## Two platforms, two sources of truth
 *
 * `ExecutionLog` records runs **Cronsole performed** — a Windows task firing on
 * its own schedule writes nothing there. So:
 *
 * - **Cronsole-native** tasks score from `ExecutionLog`, which genuinely *is*
 *   their run history (`NativeScheduler` executes the work and records it).
 * - **Windows** tasks score from what **Windows itself** reports: `lastRunTime`,
 *   `lastTaskResult` (the exit code), and `numberOfMissedRuns`, carried in the
 *   sync snapshot. Scoring these from `ExecutionLog` would have marked nearly
 *   every task on a real machine as never-run.
 *
 * Signals that cannot exist for a platform are **absent**, not defaulted to
 * healthy: a fire-and-forget Windows trigger has no meaningful duration, so it
 * has no duration signal at all.
 */

import { PlatformType, TaskStatus, ExecutionStatus } from '@prisma/client';
import { TaskService } from './TaskService.js';
import { isSuccessStatus, isPendingStatus } from './geminiApi.js';
import { isN8nSuccessStatus, isN8nPendingStatus } from './n8nApi.js';

export type HealthTier = 'ok' | 'attention' | 'critical' | 'unknown';

export interface HealthSignal {
  /** Stable identifier — the UI keys copy and icons off this, not the prose. */
  code: string;
  severity: 'critical' | 'warn' | 'info';
  /** One sentence a user can act on. */
  summary: string;
  /** **Where this came from.** Never omitted: a claim without its source is the thing we are avoiding. */
  evidence: string;
  /** Points deducted. `info` signals always weigh 0 — they explain, they don't judge. */
  weight: number;
}

export interface TaskHealth {
  taskId: string;
  name: string;
  platform: PlatformType;
  category: string;
  /**
   * Windows' own task, per the server's single definition
   * (`TaskService.isSystemTask`). Carried so the UI can apply the same
   * personal/system lens the dashboard already uses: on a real machine 257 of
   * 354 tasks are `\Microsoft\`, and a "needs attention" list led by
   * `AikCertEnrollTask` re-creates the exact burial the lens exists to prevent.
   */
  isSystem: boolean;
  tier: HealthTier;
  /** 0–100, or null when there is nothing to score. A ranking key, not a grade. */
  score: number | null;
  signals: HealthSignal[];
}

export interface HealthExecution {
  status: ExecutionStatus;
  triggeredAt: Date;
  durationMs: number | null;
}

export interface HealthInputTask {
  id: string;
  name: string;
  platform: PlatformType;
  category: string;
  /** The platform's native id — used only to ask whether Windows owns this task. */
  externalId: string;
  /** This user filed it under system tasks (`TaskHidden`). Absent = no. */
  hiddenByUser?: boolean;
  status: TaskStatus;
  schedule: string | null;
  nextRunTime: Date | null;
  /** When this row was last written by a sync — the "as of" for platform evidence. */
  updatedAt: Date;
  /** The platform snapshot. For Windows: the agent's `task:list` payload. */
  metadata: unknown;
  /** Most recent first, bounded by the caller. */
  executions: HealthExecution[];
}

/**
 * Task Scheduler's informational result codes. These are **not** exit codes, and
 * treating them as failures is how "your task is broken" gets shown for a task
 * that is running perfectly well right now.
 */
const SCHED_CODES: Record<
  number,
  { severity: HealthSignal['severity']; summary: string; code?: string } | null
> = {
  0: null, // success
  267009: { severity: 'info', summary: 'The task is currently running.' },
  267010: { severity: 'info', summary: 'Windows reports the task as disabled.' },
  267011: null, // has not run yet — reported as "never run" from lastRunTime instead
  267014: { severity: 'warn', summary: 'The last run was terminated before it finished.' },
  // 0x40010004 DBG_TERMINATE_PROCESS — the process was killed, typically at
  // shutdown or by the task's own "stop if it runs longer than" setting. Seen on
  // a real machine reported as a plain exit code, which read as "the last run
  // failed" for a task that was simply cut short. Different fact, different fix.
  1073807364: { severity: 'warn', summary: 'The last run was stopped before it finished.' },
  // 0x800710E0 (signed, as the agent reports it) — Windows refused the start, so
  // nothing ran and there is no exit code. Typically a schedule missed while the
  // PC was off (event 153). Windows still stamps lastRunTime with the refusal.
  [-2147020576]: {
    severity: 'warn',
    code: 'run-not-started',
    summary: 'Windows did not start the last scheduled run, often because the PC was off at the time.'
  }
};

/** A task idle this long past its own next-run time is worth surfacing. */
const OVERDUE_GRACE_MS = 24 * 60 * 60 * 1000;

/** How much slower than typical a run has to be before it is worth mentioning. */
const DRIFT_MULTIPLE = 3;

const WEIGHTS = {
  missing: 60,
  lastRunFailed: 50,
  recentFailure: 45,
  failureStreak: 15,
  overdue: 20,
  neverRun: 20,
  missedRuns: 15,
  terminated: 15,
  durationDrift: 10
};

export type WindowsSnapshot = {
  reportsRunResult: boolean;
  /**
   * Whether the agent reported a last-run time **at all** — separate from
   * `reportsRunResult` because the two arrived in different agent builds.
   * `lastRunTime` has been in `task:list` since long before `lastTaskResult`,
   * so an agent that cannot answer "did the last run fail?" can still answer
   * "when did it last run?" — which is the whole basis of the idle report.
   */
  reportsLastRun: boolean;
  lastRunTime: Date | null;
  lastTaskResult: number | null;
  numberOfMissedRuns: number | null;
};

/**
 * Read the platform snapshot, keeping "the agent never told us" distinct from
 * "the agent told us there is nothing".
 *
 * That distinction is load-bearing. `lastTaskResult` only started being reported
 * in 2026-07-28's agent build, so **until an agent is republished the key is
 * absent entirely** — and reading absence as "never ran" would flag every
 * Windows task on the machine at once. Absent key → no evidence → `unknown`.
 * Present-but-null → the task genuinely has not run.
 */
export function readWindowsSnapshot(metadata: unknown): WindowsSnapshot {
  const m = (metadata && typeof metadata === 'object' ? metadata : {}) as Record<string, unknown>;
  const parseDate = (v: unknown) => {
    if (typeof v !== 'string' && typeof v !== 'number') return null;
    const d = new Date(v);
    return Number.isNaN(d.getTime()) || d.getUTCFullYear() < 2000 ? null : d;
  };

  return {
    reportsRunResult: 'lastTaskResult' in m,
    reportsLastRun: 'lastRunTime' in m,
    lastRunTime: parseDate(m.lastRunTime),
    lastTaskResult: typeof m.lastTaskResult === 'number' ? m.lastTaskResult : null,
    numberOfMissedRuns: typeof m.numberOfMissedRuns === 'number' ? m.numberOfMissedRuns : null
  };
}

/** Median of a numeric sample. Median, not mean — one 40-minute outlier shouldn't set the baseline. */
function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const ago = (date: Date, now: Date) => {
  const days = Math.floor((now.getTime() - date.getTime()) / 86400000);
  if (days >= 1) return `${days} day${days === 1 ? '' : 's'} ago`;
  const hours = Math.floor((now.getTime() - date.getTime()) / 3600000);
  return hours >= 1 ? `${hours} hour${hours === 1 ? '' : 's'} ago` : 'less than an hour ago';
};

/**
 * Score one task.
 *
 * Deliberately pure and `now`-injected so the time-relative signals (overdue,
 * last success age) are testable without freezing the clock globally.
 */
export function scoreTask(task: HealthInputTask, now: Date): TaskHealth {
  const signals: HealthSignal[] = [];
  const base = {
    taskId: task.id,
    name: task.name,
    platform: task.platform,
    category: task.category,
    // One definition of "Windows owns this", shared with the dashboard's lens.
    isSystem: TaskService.isSystemTask(task.externalId, task.platform, task.hiddenByUser)
  };

  const add = (
    code: string,
    severity: HealthSignal['severity'],
    summary: string,
    evidence: string,
    weight = 0
  ) => signals.push({ code, severity, summary, evidence, weight: severity === 'info' ? 0 : weight });

  // --- states that apply to every platform ---------------------------------

  if (task.status === TaskStatus.MISSING) {
    add(
      'missing',
      'critical',
      'The platform no longer has this task.',
      `Cronsole's last sync did not find ${task.name} on the platform`,
      WEIGHTS.missing
    );
    // Nothing else is worth saying about a task that is gone — every other
    // signal would be describing a snapshot of something that no longer exists.
    return { ...base, tier: 'critical', score: Math.max(0, 100 - WEIGHTS.missing), signals };
  }

  const disabled = task.status === TaskStatus.DISABLED;
  if (disabled) {
    // Explicitly NOT a deduction. Parking a task is the recommended safe action
    // — it is why `set_task_status` ships ungated over MCP — so scoring it as
    // unhealthy would punish the very behavior the product asks for.
    add('disabled', 'info', 'This task is disabled, so it will not run.', 'Cronsole task status is DISABLED');
  }

  if (!task.schedule) {
    add(
      'no-schedule',
      'info',
      'This task has no recurring schedule — it runs on demand or on an event.',
      'No cron-expressible trigger was found on the platform'
    );
  }

  // --- platform-specific evidence ------------------------------------------

  if (task.platform === PlatformType.TASKHUB_NATIVE) {
    scoreNativeExecutions(task, now, add, disabled);
  } else if (task.platform === PlatformType.GITHUB_ACTIONS) {
    // A GitHub task with no run evidence is `unknown`, not `ok` — the same
    // early return the Windows branch below makes for an agent that predates
    // run-result reporting. Any signal already added (a workflow GitHub
    // auto-disabled, say) still travels: `unknown` is the absence of a verdict
    // about its runs, not a reason to withhold what we do know.
    if (!scoreGitHubRuns(task, now, add, disabled)) {
      return { ...base, tier: 'unknown', score: null, signals };
    }
  } else if (task.platform === PlatformType.VERCEL_CRON) {
    // **Vercel publishes no run history for a cron**, so there is nothing here
    // to score with and `unknown` is the whole verdict — permanently, not until
    // some future sync fills it in. Said as a property of the platform rather
    // than as a gap in Cronsole, because the two suggest opposite next actions:
    // one is "wait", the other is "go and look at your function logs".
    //
    // Scoring `enabledAt` instead would report every configured cron as healthy,
    // which is the confident lie the observer exists to avoid: *configured* and
    // *working* are different claims and only one of them is knowable here.
    add(
      'no-run-evidence',
      'info',
      'Cronsole has no run results for this cron job.',
      "Vercel publishes no run history for cron jobs — their invocations appear only in the project's function logs"
    );
    return { ...base, tier: 'unknown', score: null, signals };
  } else if (task.platform === PlatformType.GEMINI_TRIGGERS) {
    // The first *hosted* platform with real run evidence, and the only one that
    // also publishes the platform's own failure count. Same early return GitHub
    // makes when the flag is false: `unknown` is the absence of a verdict about
    // the runs, not a reason to withhold the auto-pause signal that was already
    // added.
    if (!scoreGeminiRuns(task, now, add, disabled)) {
      return { ...base, tier: 'unknown', score: null, signals };
    }
  } else if (task.platform === PlatformType.N8N) {
    // Real run evidence on an observer, so a real arm — and the same early
    // return as GitHub and Gemini when this sync could not read the executions.
    if (!scoreN8nRuns(task, now, add, disabled)) {
      return { ...base, tier: 'unknown', score: null, signals };
    }
  } else if (task.platform === PlatformType.WINDOWS_TASK_SCHEDULER) {
    const snapshot = readWindowsSnapshot(task.metadata);

    if (!snapshot.reportsRunResult) {
      // The agent predates run-result reporting. Say so rather than guessing —
      // and note this is *why* it is unknown, so nobody debugs a task that is fine.
      add(
        'no-run-evidence',
        'info',
        'Cronsole has no run results for this task yet.',
        'The connected agent does not report last-run results — republish the agent to enable health checks'
      );
      return { ...base, tier: 'unknown', score: null, signals };
    }

    scoreWindowsSnapshot(task, snapshot, now, add, disabled);
  } else {
    // A platform with no run evidence of its own — Claude routines, and any
    // source added before it has somewhere to report outcomes from.
    //
    // This used to be the Windows branch's `else`, so **every** such task was
    // scored by reading a Windows snapshot out of its metadata and, finding
    // none, told to "republish the agent". That is a true sentence about exactly
    // one platform and a misdirection everywhere else, and it would have greeted
    // the next source added here with advice about an agent it does not have.
    add(
      'no-run-evidence',
      'info',
      'Cronsole has no run results for this task yet.',
      `${task.platform} does not report run outcomes to Cronsole`
    );
    return { ...base, tier: 'unknown', score: null, signals };
  }

  return finalize(base, signals);
}

function scoreNativeExecutions(
  task: HealthInputTask,
  now: Date,
  add: (c: string, s: HealthSignal['severity'], sum: string, ev: string, w?: number) => void,
  disabled: boolean
) {
  const runs = task.executions;

  if (runs.length === 0) {
    if (!disabled) {
      add(
        'never-run',
        'warn',
        'This task has never run.',
        'Cronsole has no execution records for it',
        WEIGHTS.neverRun
      );
    }
    return;
  }

  const [latest] = runs;
  const failed = (r: HealthExecution) => r.status === 'FAILURE' || r.status === 'TIMEOUT';

  if (failed(latest)) {
    add(
      'recent-failure',
      'critical',
      `The most recent run ${latest.status === 'TIMEOUT' ? 'timed out' : 'failed'}.`,
      `Execution record from ${ago(latest.triggeredAt, now)} has status ${latest.status}`,
      WEIGHTS.recentFailure
    );

    const streak = runs.findIndex(r => !failed(r));
    const streakLength = streak === -1 ? runs.length : streak;
    if (streakLength >= 3) {
      add(
        'failure-streak',
        'critical',
        `The last ${streakLength} runs all failed.`,
        `${streakLength} consecutive failing execution records`,
        WEIGHTS.failureStreak
      );
    }
  }

  // Duration drift, native only: for a Windows task `durationMs` is the time to
  // *ask* the agent to start something, so comparing it would be meaningless.
  const durations = runs.filter(r => typeof r.durationMs === 'number').map(r => r.durationMs as number);
  if (durations.length >= 4 && typeof latest.durationMs === 'number') {
    const baseline = median(durations.slice(1));
    if (baseline > 0 && latest.durationMs >= baseline * DRIFT_MULTIPLE) {
      add(
        'duration-drift',
        'warn',
        'The last run took much longer than usual.',
        `${Math.round(latest.durationMs / 1000)}s against a typical ${Math.round(baseline / 1000)}s`,
        WEIGHTS.durationDrift
      );
    }
  }
}

/**
 * Score a GitHub Actions workflow from **real run outcomes**.
 *
 * This is the branch the platform was worth adding for. Everywhere else in this
 * file a run's outcome is either Cronsole's own (`ExecutionLog`, native) or an
 * exit code the agent read back off Task Scheduler — and for a Windows task a
 * Cronsole-recorded `SUCCESS` only ever means *the agent accepted a start*.
 * GitHub reports `conclusion` for the run itself: `success`, `failure`,
 * `cancelled`, `timed_out`. So the evidence sentence here can name the thing the
 * user actually cares about, and the health tier means what it looks like.
 *
 * Two rules carried over unchanged, because they are what stops a summary
 * lying:
 *
 * **`reportsRunResult` is present-and-boolean, so absence is `unknown`.** A run
 * query that failed leaves the flag `false`, and that scores nothing at all
 * rather than reading as "never ran" — the same reason the Windows snapshot
 * distinguishes an absent key from a null one. Flagging every workflow in a
 * repository because one rate-limited request came back empty is exactly the
 * dashboard-scale wrongness this file exists to avoid.
 *
 * **A disabled workflow is not unhealthy**, and GitHub disables scheduled
 * workflows *by itself* after 60 days of repository inactivity. That is the
 * single most useful thing this observer surfaces, so it is called out as its
 * own signal with GitHub's reason attached rather than folded into the generic
 * `disabled` note — a workflow someone believes runs nightly having quietly
 * stopped two months ago is a fact, not a preference.
 */
function scoreGitHubRuns(
  task: HealthInputTask,
  now: Date,
  add: (c: string, s: HealthSignal['severity'], sum: string, ev: string, w?: number) => void,
  disabled: boolean
): boolean {
  const m = (task.metadata && typeof task.metadata === 'object' ? task.metadata : {}) as Record<string, unknown>;
  const asOf = `as of the sync at ${task.updatedAt.toISOString()}`;

  // GitHub turned it off on its own. Reported whether or not it also has run
  // evidence, and deliberately as `warn` rather than `info`: unlike a task a
  // person parked, nobody chose this.
  if (disabled && typeof m.disabledReason === 'string' && m.state === 'disabled_inactivity') {
    add(
      'workflow-auto-disabled',
      'warn',
      'GitHub disabled this scheduled workflow for repository inactivity.',
      `GitHub reports state "disabled_inactivity" ${asOf}`,
      WEIGHTS.missedRuns
    );
  }

  if (m.reportsRunResult !== true) {
    add(
      'no-run-evidence',
      'info',
      'Cronsole has no run results for this workflow yet.',
      'GitHub did not return a run list on the last sync — sync again to check',
      0
    );
    return false;
  }

  const runCount = typeof m.scheduledRunCount === 'number' ? m.scheduledRunCount : 0;
  if (runCount === 0) {
    if (!disabled) {
      add(
        'never-run',
        'warn',
        'This workflow has never completed a scheduled run.',
        `GitHub reports no finished \`schedule\` runs ${asOf}`,
        WEIGHTS.neverRun
      );
    }
    // Evidence, not silence: GitHub answered, and the answer was that there are
    // no finished scheduled runs. That is a fact worth scoring.
    return true;
  }

  const conclusion = typeof m.lastConclusion === 'string' ? m.lastConclusion : null;
  const lastRun = typeof m.lastRunTime === 'string' ? new Date(m.lastRunTime) : null;
  const when = lastRun && !Number.isNaN(lastRun.getTime()) ? ago(lastRun, now) : 'at an unreported time';

  if (conclusion && conclusion !== 'success') {
    // `cancelled` and `skipped` are outcomes somebody or something chose, not
    // breakage — named, weighted lower, and never called a failure.
    const chosen = conclusion === 'cancelled' || conclusion === 'skipped';
    add(
      chosen ? 'run-terminated' : 'recent-failure',
      chosen ? 'warn' : 'critical',
      `The most recent scheduled run ${describeConclusion(conclusion)}.`,
      `GitHub reports conclusion "${conclusion}" for the run ${when}`,
      chosen ? WEIGHTS.terminated : WEIGHTS.recentFailure
    );

    const streak = typeof m.failureStreak === 'number' ? m.failureStreak : 0;
    if (streak >= 3) {
      add(
        'failure-streak',
        'critical',
        `The last ${streak} scheduled runs all ended without success.`,
        `${streak} consecutive non-success conclusions in the ${runCount} runs GitHub returned`,
        WEIGHTS.failureStreak
      );
    }
  }

  return true;
}

/**
 * Score a Gemini trigger from **real run outcomes and the platform's own count**.
 *
 * The first hosted source with either. GitHub reports a `conclusion` per run and
 * that is scored one function up; Vercel reports nothing and is honestly
 * `unknown`. Gemini reports both an execution list *and* a
 * `consecutive_failure_count` maintained by the platform — and the second is the
 * more reliable of the two, because it is the number the platform itself acts on
 * when it decides to stop running the trigger.
 *
 * Three rules, and the first two are carried over unchanged because they are what
 * stops a summary lying:
 *
 * **`reportsRunResult` is present-and-boolean, so absence is `unknown`.** A sync
 * whose per-trigger execution read failed leaves the flag `false`, and that
 * scores nothing at all rather than reading as "never ran". Flagging every
 * trigger in an account because one rate-limited request came back empty is
 * exactly the dashboard-scale wrongness this file exists to avoid.
 *
 * **A trigger somebody paused is not unhealthy**, for the reason a disabled task
 * anywhere is not: parking something is the recommended safe action.
 *
 * **But a trigger the *platform* paused is a different fact, and outranks the
 * generic note.** Gemini disables a trigger by itself after
 * `max_consecutive_failures` consecutive failures — nobody chose it, which is why
 * it is a `warn` rather than an `info`, exactly as GitHub's 60-day
 * `disabled_inactivity` is. It is the single most useful thing this source
 * surfaces: a nightly agent that has been dead for a week looks, from every other
 * angle, like a trigger somebody deliberately parked.
 */
function scoreGeminiRuns(
  task: HealthInputTask,
  now: Date,
  add: (c: string, s: HealthSignal['severity'], sum: string, ev: string, w?: number) => void,
  disabled: boolean
): boolean {
  const m = (task.metadata && typeof task.metadata === 'object' ? task.metadata : {}) as Record<string, unknown>;
  const asOf = `as of the sync at ${task.updatedAt.toISOString()}`;

  const failures = typeof m.consecutiveFailureCount === 'number' ? m.consecutiveFailureCount : 0;
  const ceiling = typeof m.maxConsecutiveFailures === 'number' ? m.maxConsecutiveFailures : null;

  // Gemini turned it off on its own. Reported whether or not run evidence also
  // arrived, because it is a fact about the trigger rather than about this sync.
  if (disabled && m.platformStatus === 'disabled') {
    add(
      'trigger-auto-paused',
      'warn',
      'Gemini paused this trigger itself after consecutive failures.',
      `Gemini reports status "disabled" after ${failures} consecutive failure${failures === 1 ? '' : 's'}` +
        `${ceiling ? ` against a maximum of ${ceiling}` : ''} ${asOf}`,
      WEIGHTS.missedRuns
    );
  }

  if (m.reportsRunResult !== true) {
    add(
      'no-run-evidence',
      'info',
      'Cronsole has no run results for this trigger yet.',
      'Gemini did not return an execution list on the last sync — sync again to check',
      0
    );
    return false;
  }

  // The platform's own count, scored before the execution list. It is the number
  // Gemini acts on, and it survives an execution page that has rolled over.
  if (failures >= 3) {
    add(
      'failure-streak',
      'critical',
      `The last ${failures} runs all failed.`,
      `Gemini reports a consecutive failure count of ${failures}` +
        `${ceiling ? ` against a maximum of ${ceiling}, after which it pauses the trigger` : ''} ${asOf}`,
      WEIGHTS.failureStreak
    );
  }

  const runCount = typeof m.executionCount === 'number' ? m.executionCount : 0;
  if (runCount === 0) {
    if (!disabled) {
      add(
        'never-run',
        'warn',
        'This trigger has never completed a run.',
        `Gemini reports no finished executions ${asOf}`,
        WEIGHTS.neverRun
      );
    }
    // Evidence, not silence: Gemini answered, and the answer was that there are
    // no finished executions. That is a fact worth scoring.
    return true;
  }

  const status = typeof m.lastStatus === 'string' ? m.lastStatus : null;
  const lastRun = typeof m.lastRunTime === 'string' ? new Date(m.lastRunTime) : null;
  const when = lastRun && !Number.isNaN(lastRun.getTime()) ? ago(lastRun, now) : 'at an unreported time';

  // **`completed` is the platform's word for a clean run**, and `succeeded` is
  // the docs' — `isSuccessStatus` holds both, in one definition shared with the
  // connector. Hard-coding `succeeded` here scored every healthy Gemini task
  // **critical** and reported *"the most recent run ended as \"completed\""*,
  // which reads as a bug in Cronsole rather than a claim about the task.
  //
  // A run still in progress reaches this at all only if something upstream let
  // it through, so it is excluded here too rather than trusted: an unfinished
  // run is not an outcome, and scoring one as a failure is the same mistake in a
  // second place.
  // ([#83](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#83))
  if (status && !isSuccessStatus(status) && !isPendingStatus(status)) {
    const chosen = status === 'cancelled';
    add(
      chosen ? 'run-terminated' : 'recent-failure',
      chosen ? 'warn' : 'critical',
      `The most recent run ${chosen ? 'was cancelled' : `ended as "${status}"`}.`,
      `Gemini reports status "${status}" for the execution ${when}`,
      chosen ? WEIGHTS.terminated : WEIGHTS.recentFailure
    );
  }

  return true;
}

/**
 * n8n executions, as the last sync summarized them.
 *
 * The streak is counted by the connector from the newest finished runs, since
 * n8n publishes no failure count of its own. Statuses go through the same
 * `isN8n*Status` definitions the connector uses — #83's lesson from Gemini.
 */
function scoreN8nRuns(
  task: HealthInputTask,
  now: Date,
  add: (c: string, s: HealthSignal['severity'], sum: string, ev: string, w?: number) => void,
  disabled: boolean
): boolean {
  const m = (task.metadata && typeof task.metadata === 'object' ? task.metadata : {}) as Record<string, unknown>;
  const asOf = `as of the sync at ${task.updatedAt.toISOString()}`;

  if (m.reportsRunResult !== true) {
    add(
      'no-run-evidence',
      'info',
      'Cronsole has no run results for this workflow yet.',
      'n8n did not return an execution list on the last sync — sync again to check'
    );
    return false;
  }

  const runCount = typeof m.executionCount === 'number' ? m.executionCount : 0;
  if (runCount === 0) {
    // An on-demand workflow nobody has started yet is unused, not broken.
    const onDemand = m.onDemand === true;
    if (!disabled) {
      add(
        'never-run',
        onDemand ? 'info' : 'warn',
        'n8n has no finished run of this workflow.',
        `n8n returned no finished executions ${asOf} — it may never have run, or the instance pruned its history`,
        WEIGHTS.neverRun
      );
    }
    return true;
  }

  const failures = typeof m.consecutiveFailureCount === 'number' ? m.consecutiveFailureCount : 0;
  if (failures >= 3) {
    add(
      'failure-streak',
      'critical',
      `The last ${failures} runs all failed.`,
      `n8n's ${failures} most recent finished executions did not succeed ${asOf}`,
      WEIGHTS.failureStreak
    );
  }

  const status = typeof m.lastStatus === 'string' ? m.lastStatus : null;
  const lastRun = typeof m.lastRunTime === 'string' ? new Date(m.lastRunTime) : null;
  const when = lastRun && !Number.isNaN(lastRun.getTime()) ? ago(lastRun, now) : 'at an unreported time';

  if (status && !isN8nSuccessStatus(status) && !isN8nPendingStatus(status)) {
    const chosen = status === 'canceled';
    add(
      chosen ? 'run-terminated' : 'recent-failure',
      chosen ? 'warn' : 'critical',
      `The most recent run ${chosen ? 'was cancelled' : `ended as "${status}"`}.`,
      `n8n reports status "${status}" for the execution ${when}`,
      chosen ? WEIGHTS.terminated : WEIGHTS.recentFailure
    );
  }

  return true;
}

/** A GitHub `conclusion`, as a verb phrase. */
function describeConclusion(conclusion: string): string {
  switch (conclusion) {
    case 'failure':
      return 'failed';
    case 'timed_out':
      return 'timed out';
    case 'cancelled':
      return 'was cancelled';
    case 'skipped':
      return 'was skipped';
    case 'action_required':
      return 'is waiting for approval';
    case 'startup_failure':
      return 'could not start';
    default:
      return `ended as "${conclusion}"`;
  }
}

function scoreWindowsSnapshot(
  task: HealthInputTask,
  snapshot: WindowsSnapshot,
  now: Date,
  add: (c: string, s: HealthSignal['severity'], sum: string, ev: string, w?: number) => void,
  disabled: boolean
) {
  const asOf = `as of the sync at ${task.updatedAt.toISOString()}`;

  if (snapshot.lastRunTime === null) {
    if (!disabled) {
      add(
        'never-run',
        'warn',
        'Windows has no record of this task ever running.',
        `Windows reported no last-run time ${asOf}`,
        WEIGHTS.neverRun
      );
    }
  } else if (snapshot.lastTaskResult !== null && snapshot.lastTaskResult !== 0) {
    const known = SCHED_CODES[snapshot.lastTaskResult];
    if (known === undefined) {
      // A genuine non-zero exit code from whatever the task runs.
      add(
        'last-run-failed',
        'critical',
        'The last run failed.',
        `Windows recorded exit code ${snapshot.lastTaskResult} for the run at ${snapshot.lastRunTime.toISOString()}`,
        WEIGHTS.lastRunFailed
      );
    } else if (known !== null) {
      add(
        known.code ?? (known.severity === 'warn' ? 'run-terminated' : `sched-${snapshot.lastTaskResult}`),
        known.severity,
        known.summary,
        `Windows result code ${snapshot.lastTaskResult} recorded at ${snapshot.lastRunTime.toISOString()}`,
        WEIGHTS.terminated
      );
    }
  }

  // Never for a disabled task. Windows keeps counting missed starts while a
  // task is parked, so charging them here scores a task for doing exactly what
  // disabling it means — and **disabling is the recommended safe action**, the
  // same reason `set_task_status` ships ungated over MCP. A health model that
  // penalizes the safe fix pushes people toward the unsafe ones. `overdue`
  // below already skipped disabled tasks for this reason; this signal was the
  // inconsistency, and it put a parked task at the top of the worst-first list.
  if (!disabled && snapshot.numberOfMissedRuns && snapshot.numberOfMissedRuns > 0) {
    const plural = snapshot.numberOfMissedRuns === 1 ? '' : 's';
    add(
      'missed-runs',
      'warn',
      `Windows missed ${snapshot.numberOfMissedRuns} scheduled start${plural}.`,
      `Windows reported ${snapshot.numberOfMissedRuns} missed run${plural} ${asOf}`,
      WEIGHTS.missedRuns
    );
  }

  // Overdue is judged against the platform's OWN next-run time, and the evidence
  // names the snapshot it came from — otherwise a stale sync would read as a
  // stalled task.
  if (
    !disabled &&
    task.nextRunTime &&
    now.getTime() - task.nextRunTime.getTime() > OVERDUE_GRACE_MS &&
    (snapshot.lastRunTime === null || snapshot.lastRunTime < task.nextRunTime)
  ) {
    add(
      'overdue',
      'warn',
      'This task was due to run and there is no sign that it did.',
      `Windows expected a run at ${task.nextRunTime.toISOString()} (${ago(task.nextRunTime, now)}) and reported no later run ${asOf}`,
      WEIGHTS.overdue
    );
  }
}

function finalize(
  base: Pick<TaskHealth, 'taskId' | 'name' | 'platform' | 'category' | 'isSystem'>,
  signals: HealthSignal[]
): TaskHealth {
  const deduction = signals.reduce((sum, s) => sum + s.weight, 0);
  const score = Math.max(0, Math.min(100, 100 - deduction));

  const tier: HealthTier = signals.some(s => s.severity === 'critical')
    ? 'critical'
    : signals.some(s => s.severity === 'warn')
      ? 'attention'
      : 'ok';

  return { ...base, tier, score, signals };
}

/** Rank a set of tasks worst-first, so "Needs attention" is the top of the list. */
export function rankByHealth(results: TaskHealth[]): TaskHealth[] {
  const tierOrder: Record<HealthTier, number> = { critical: 0, attention: 1, unknown: 2, ok: 3 };
  return [...results].sort(
    (a, b) =>
      tierOrder[a.tier] - tierOrder[b.tier] ||
      (a.score ?? 101) - (b.score ?? 101) ||
      a.name.localeCompare(b.name)
  );
}

/** The counts the dashboard badge and the view header report. */
export function summarizeHealth(results: TaskHealth[]) {
  return {
    tasks: results.length,
    critical: results.filter(r => r.tier === 'critical').length,
    attention: results.filter(r => r.tier === 'attention').length,
    unknown: results.filter(r => r.tier === 'unknown').length,
    ok: results.filter(r => r.tier === 'ok').length
  };
}
