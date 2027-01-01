/**
 * Template packs — curated sets of templates a user can import in one go.
 *
 * ## Why membership is declared, not derived
 *
 * The gallery used to define these as JavaScript predicates (`tags.includes('dev')`,
 * `category === 'monitoring'`). That reads fine until someone tags an unrelated
 * template `dev` and the "Developer Pack" silently gains a member — a change
 * nothing reports, nothing tests, and no diff shows. Once a pack is a
 * **downloadable artifact**, that is no longer a cosmetic problem: it changes
 * what lands in someone's catalog.
 *
 * So a pack lists its `templateIds` explicitly. Adding a template to a pack is a
 * reviewable line in a diff, and `buildRegistry` **fails the build** on an id
 * that doesn't exist — the failure mode moves from silent drift to a broken
 * build, which is the trade this project makes everywhere else.
 *
 * ## Packs are curation, not shipping batches
 *
 * `bundled.ts` groups templates by the batch they shipped in (`devPack`,
 * `aiPack`, `extendedPack`). Those are release history. A pack is what a *user*
 * would want in one download, so packs deliberately cross-cut those arrays —
 * "Backup & Cleanup" draws from three of them.
 *
 * **Overlap is expected and fine.** `dev-docker-prune` is legitimately both a
 * developer tool and a cleanup job; a template may appear in several packs.
 *
 * ## Presentation lives in the gallery, not here
 *
 * Icons and colors stay in the site, keyed by pack id, with a default for
 * unknown ids — so adding a pack here needs no site change.
 */

export interface BundledPack {
  /** Stable kebab-case id. Also the bundle filename: `packs/<id>.json`. */
  id: string;
  name: string;
  description: string;
  /**
   * Explicit membership. Every id must exist in the catalog or the registry
   * build throws — see buildRegistry.
   */
  templateIds: string[];
}

export const bundledPacks: BundledPack[] = [
  {
    id: 'starters',
    name: 'Script Starters',
    description:
      'Blank-slate primitives for PowerShell, Bash, Python, Node, executables and HTTP — the fastest way to schedule any command.',
    templateIds: [
      'tpl_starter_powershell_script',
      'tpl_starter_powershell_inline',
      'tpl_starter_batch_script',
      'tpl_starter_python_windows',
      'tpl_starter_node_windows',
      'tpl_starter_run_exe',
      'tpl_starter_webhook_windows',
      'tpl_starter_vbscript',
      'tpl_starter_zsh_script',
      'tpl_starter_bash_script',
      'tpl_starter_python_macos',
      'tpl_starter_node_macos',
      'tpl_starter_applescript',
      'tpl_starter_shell_inline_macos',
      'tpl_starter_webhook_macos',
      'tpl_starter_python_cross',
      'tpl_starter_node_cross',
      'tpl_starter_git_sync',
      'tpl_starter_claude_routine',
      'tpl_starter_chatgpt_link'
    ]
  },
  {
    id: 'developer',
    name: 'Developer Pack',
    description:
      'Keep repos fresh and toolchains healthy: git hygiene, npm checks, builds, tests, Docker upkeep.',
    templateIds: [
      'dev-git-fetch-prune',
      'dev-git-maintenance',
      'dev-git-autocommit-push',
      'dev-npm-outdated-check',
      'dev-npm-nightly-build',
      'dev-npm-test-run',
      'dev-dotnet-build',
      'dev-docker-prune',
      'dev-docker-compose-up',
      'dev-brew-update',
      'dev-npm-audit-check',
      'dev-pip-audit-check',
      'dev-pytest-run',
      'dev-cargo-audit-check',
      'dev-go-test-run',
      'native-script-git-unpushed-work',
      'tpl_github_pr_triage',
      'tpl_starter_git_sync'
    ]
  },
  {
    id: 'ai-agents',
    name: 'AI & Agents',
    description:
      'Run Claude Code and Codex unattended — headless prompts, repo digests, autofix — plus AI prompt patterns.',
    templateIds: [
      'ai-claude-headless-run',
      'ai-claude-repo-digest',
      'ai-claude-autofix-commit',
      'ai-claude-log-cleanup',
      'ai-codex-headless-run',
      'ai-codex-repo-digest',
      'ai-codex-autofix-workspace',
      'tpl_morning_news_digest',
      'tpl_github_pr_triage',
      'tpl_starter_claude_routine',
      'tpl_starter_chatgpt_link'
    ]
  },
  {
    id: 'backup-cleanup',
    name: 'Backup & Cleanup',
    description:
      'Protect data and reclaim disk: scheduled database backups, folder mirrors, temp-file sweeps, and log rotation.',
    templateIds: [
      'tpl_daily_database_backup',
      'tpl_weekly_system_cleanup',
      'bkp-folder-zip',
      'bkp-robocopy-mirror',
      'bkp-registry-export',
      'bkp-sqlite-backup',
      'bkp-git-bundle',
      'bkp-restic-backup',
      'bkp-mysql-dump',
      'bkp-mongodump',
      'bkp-redis-bgsave',
      'bkp-wsl-export',
      'bkp-scheduled-tasks-export',
      'bkp-driver-export',
      'bkp-hyperv-vm-export',
      'native-script-file-integrity',
      'bkp-zip-integrity-test',
      'cln-pip-cache-purge',
      'bkp-system-restore-point',
      'cln-old-files',
      'cln-windows-temp-purge',
      'cln-recycle-bin',
      'cln-macos-trash-purge',
      'dev-docker-prune',
      'ai-claude-log-cleanup',
      'sys-postgres-vacuum'
    ]
  },
  {
    id: 'monitoring',
    name: 'Monitoring',
    description:
      'Watch what matters — health checks, webhooks, disk reports, and status pings on a schedule.',
    templateIds: [
      'mon-disk-report',
      'mon-ping-host',
      'mon-service-health',
      'mon-log-error-scan',
      'mon-failed-scheduled-tasks',
      'mon-top-processes',
      'mon-physical-disk-health',
      'mon-macos-time-machine-status',
      'mon-dns-resolution-check',
      'mon-listening-ports-snapshot',
      'mon-local-admins-audit',
      'mon-firewall-profile-status',
      'mon-last-boot-uptime',
      'mon-windows-cert-expiry',
      'mon-defender-signature-age',
      'mon-macos-filevault-status',
      'mon-bitlocker-status',
      'mon-startup-items-snapshot',
      'mon-hosts-file-hash',
      'mon-macos-disk-free',
      'mon-memory-free-snapshot',
      'mon-failed-logons',
      'mon-public-ip-log',
      'mon-stopped-auto-services',
      'mon-unexpected-shutdowns',
      'mon-shared-folders-audit',
      'mon-largest-files',
      'mon-device-errors',
      'native-check-healthchecks-badge',
      'native-script-content-freshness',
      'native-script-domain-expiry',
      'dev-docker-compose-up',
      'tpl_starter_webhook_windows',
      'tpl_starter_webhook_macos'
    ]
  },
  {
    /**
     * Added with the templates themselves (2026-08-13). Cronsole-native is the
     * only source that needs no agent and no credential, so this is the pack a
     * fresh install can use before anything else is set up — which is also why
     * two of its members are `core`.
     */
    id: 'cronsole-native',
    name: 'Cronsole Native',
    description:
      'Jobs Cronsole schedules and runs itself — no agent, no Task Scheduler entry. Programs and scripts on the Cronsole host, plus HTTP uptime checks and heartbeats.',
    templateIds: [
      'native-run-program',
      'native-node-script',
      'native-python-script',
      'native-git-pull',
      'native-http-uptime-check',
      'native-http-heartbeat',
      // Scripts and checks (2026-08-15, ADR 0002). Same pack rather than two new
      // ones: this is still "what Cronsole can run without an agent", and it is
      // the set a fresh install reaches for before anything else is set up. A
      // pack per job type would split that answer four ways.
      'native-script-starter',
      'native-script-powershell-disk-report',
      'native-script-ssl-cert-expiry',
      'native-check-endpoint-healthy',
      'native-check-backup-fresh',
      'native-check-disk-space',
      'native-check-port-open',
      'native-script-pending-reboot',
      'native-ffmpeg-transcode',
      'native-image-resize',
      'native-script-docker-restart-unhealthy',
      'native-script-http-response-time',
      'native-script-folder-size-check',
      'native-script-log-rotate',
      'native-check-healthchecks-badge',
      'native-script-content-freshness',
      'native-script-domain-expiry',
      'native-script-empty-folder-sweep',
      'native-script-git-unpushed-work',
      'native-script-file-integrity',
      'native-script-github-release-watch'
    ]
  },
  {
    /**
     * Added 2026-08-13, when creating a Claude routine became possible. Kept
     * separate from `ai-agents` on purpose: that pack runs the Claude **CLI** as
     * a task on your machine, this one creates routines Anthropic runs in the
     * cloud. Same vendor, different execution model, and merging them would
     * imply the local ones need a Claude Code session (they don't) or that these
     * run on your machine (they don't).
     */
    id: 'claude-routines',
    name: 'Claude Scheduled Tasks',
    description:
      'Claude Code scheduled tasks (formerly routines) — cloud-run prompts against your repositories: issue triage, dependency review, CI digests, docs drift, standups.',
    templateIds: [
      'claude-routine-issue-triage',
      'claude-routine-dependency-review',
      'claude-routine-ci-failure-digest',
      'claude-routine-docs-drift',
      'claude-routine-standup-digest',
      'claude-routine-release-notes',
      'claude-routine-license-compliance',
      'claude-routine-stale-branch-sweep',
      'claude-routine-flaky-test-report',
      'claude-routine-todo-backlog',
      'tpl_starter_claude_routine'
    ]
  },
  {
    /**
     * Separate from `ai-agents` and from `claude-routines` for the reason those
     * two are separate from each other: same card, different execution model. A
     * Gemini trigger runs on Google's managed agent with a **tool grant** and no
     * checkout; a Claude routine runs against your repositories with a checkout
     * and no grant. Merging them would imply a template applies to both, and
     * each prompt here is written for one.
     */
    id: 'gemini-triggers',
    name: 'Gemini Triggers',
    description:
      'Scheduled Gemini agents - a prompt Google runs in its own sandbox: a morning digest emailed through a saved MCP server, a weekly repository report, a daily page watch.',
    templateIds: [
      'gemini-daily-email-digest',
      'gemini-weekly-repo-report',
      'gemini-page-watch',
      'gemini-weekly-slack-digest'
    ]
  },
  {
    /**
     * Added when packs became first-class (2026-07-28). Without it these eight
     * templates belonged to **no** pack, so "download every pack" would quietly
     * be less than the catalog — the kind of silent shortfall the pack bundles
     * exist to avoid.
     */
    id: 'system-utilities',
    name: 'System & Utilities',
    description:
      'Windows housekeeping and plumbing: service restarts, DNS flushes, update scans, battery and event-log reports, cloud sync, and heartbeats.',
    templateIds: [
      'sys-restart-service',
      'sys-defender-scan',
      'sys-flush-dns',
      'sys-update-scan',
      'sys-battery-report',
      'sys-scheduled-reboot',
      'data-export-eventlog',
      'data-rclone-sync',
      'data-scp-upload',
      'ntf-discord-heartbeat',
      'ntf-slack-webhook',
      'ntf-log-heartbeat',
      'ntf-windows-broadcast-message',
      'ntf-email-alert',
      'ntf-sms-twilio-alert',
      'ntf-ntfy-push',
      'ntf-telegram-message',
      'sys-certbot-renew',
      'sys-process-watchdog',
      'sys-macos-update-check',
      'data-rsync-folder-sync',
      'sys-installed-software-inventory',
      'sys-windows-time-resync',
      'sys-dism-health-check',
      'sys-winget-upgrade-report',
      'sys-sfc-verify-only',
      'sys-ssd-retrim',
      'data-download-file'
    ]
  }
];
