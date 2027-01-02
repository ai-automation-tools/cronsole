<h1 align="center">🗺️ Roadmap</h1>

<p align="center">
  <em>From a public, local-first scheduled-task control plane to one that sees every place a task can live, and tells the truth about each.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/now-after_public_release-F59E0B?style=for-the-badge" alt="Now: after public release">
  <img src="https://img.shields.io/badge/stage-public_since_2026--09--13-2ea44f?style=for-the-badge" alt="Stage: public since 2026-09-13">
  <a href="README.md"><img src="https://img.shields.io/badge/↩-docs_home-6B7280?style=for-the-badge" alt="Back to docs"></a>
</p>

---

The Cronsole roadmap routine (job `cronsole-roadmap`) works this file: it takes the first open item under `## After public release` that isn't `🔒 Needs owner` and isn't under **Open decisions**, builds it, ticks it, and opens a PR. **Every item above `## After public release` is a go-live gate**, and all of them closed when the repo went public on 2026-09-13; the phases up there are the record of what shipped before and around the flip. Below the line the groups run in priority order: **Next up, P0, P1, P2, Sources, P3, Post-launch**, then Open decisions (questions, not work) and two reference groups.

Ticking an item appends ` — done YYYY-MM-DD: <what landed>` (older items carry their date in italics instead) and, **in the same commit**, adds the matching line to [`CHANGELOG.md`](CHANGELOG.md) and updates any doc the change made stale (AGENTS.md §11a lists them). Keep the lines short: a shipped item's design record, verification notes and post-mortem belong in the CHANGELOG under its date, the rationale behind an invariant in [`DESIGN_NOTES.md`](DESIGN_NOTES.md), and a symptom→fix write-up in [Troubleshooting page](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html). When a material decision changes scope, edit the item here *first*, then implement. Done items stay where they are, ticked; nothing moves between sections.

Markers: `- [ ]` open, `- [-]` claimed by a run in progress, `- [x]` done, `- [!]` blocked (the reason follows on the line). An open item that begins *Partly shipped:* names its remainder in the text; one that begins *Moved:* points at where it lives now. `` `small` `` marks an item a check verifies; `🔒 Needs owner` marks one only the owner can do.

> **Note on names.** The product was called **TaskHub** until 2026-07-31. This file is
> current-tense, so it says Cronsole throughout; historical CHANGELOG entries keep the old name on
> purpose. Before 2026-10-19 this file was split into *Part I — Open work* and *Part II —
> Completed*; both are still reachable at their old anchors, and the CHANGELOG's *Roadmap
> narrative archive* appendices hold the two earlier layouts verbatim.

---

<a id="status-at-a-glance"></a>

## 📊 Status at a glance

| Area | State | What is left |
|---|---|---|
| **P0 — Security** | 🟢 **closed** *(2026-08-28)* | nothing open |
| **P1 — Correctness & honesty** | 🟢 closed, two standing items | the E2E suite in CI · the recurring status-honesty review |
| **P2 — Product value** | 🟡 rolling | periodic sync · IA redesign pass 2 · trust indicators · polish *(light/dark contrast done 2026-08-24; Dracula/Nord/Solarized/Tokyo Night themes done 2026-09-04/05)* |
| **P3 — Expansion** | 🟡 underway | POSIX agent · repair verbs · remote-access polish *(installers **cancelled** 2026-09-11 — Cronsole ships as source)* |
| **Sources** | 🟡 6 of ~9 built | Gemini usability *(A–C done, D–E open)* · POSIX agent (the big one) · Supabase observer |
| **Go-public** | 🟢 **shipped 2026-09-13** | [**The repo is public.**](https://github.com/ai-automation-tools/cronsole) Anonymous clone verified, and branch protection plus the GitHub-owned-actions policy re-checked *after* the flip rather than assumed — a visibility change is exactly the event that silently drops them. The pre-flight scanned all 767 tracked files with the repo's own patterns and found nothing new. The whole checklist, reasons included, is in [Part II](#completed--go-public); what outlived it is [Post-launch](#post-launch). **Cancelled along the way, not deferred:** code signing, installers, and error tracking — Cronsole ships as source and phones home to nobody |

**Leading the queue as of 2026-11-11:** the [audit follow-ups](#audit-2026-11-11), what the 2026-11-11
repo audit left open after releases 0.10.0 and 0.11.0, in priority order.

**Before that, as of 2026-10-02:** the [2026-08-13 follow-ups](#follow-ups-2026-08-13) — the
worst two of the unfixed remainder shipped 2026-09-25: **a `MISSING` Claude row could not be removed
by anything**, because `untrack_task` 400s for `CLAUDE_CODE` assumed every Claude row was *declared*
in the connection config, but OAuth mode tracks rows that never are, so `disconnect_claude_routine`
had nothing to reach either — fixed by checking whether the routine is actually declared before
refusing (see
[#94](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#94)) —
and the two refusal messages that pointed at each other without naming the way out now do. Two
smaller items remain open in that block. Alongside it, [periodic sync](#import-sync-split) is the
one remaining item of its own block and the larger build.
*(The [**Gemini usability**](#gemini-usability) block led this queue from 2026-08-25 and closed
2026-08-31, all five items. It is worth re-reading for one thing: it **changed a §9 invariant**
whose stated reason — "the value is needed exactly once" — live use falsified, which is the
argument for re-reading any rule whose justification is a lifecycle claim.)* Behind it, the
[source-onboarding requests](#sources-onboarding) — **all five landed the same day.** The fifth,
GitHub Actions' live verification, ran against a real repository and immediately earned its keep:
it found a defect no unit test could see ([#75](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#75)),
which is the argument for doing this on every connector rather than trusting a green suite.

**Gemini API Triggers shipped 2026-08-24** — the sixth source, and the **first hosted controller**:
run, pause, create and delete all reach real endpoints, and it reports real run outcomes. *(A
2026-08-25 smoke test against a live project found two things no stubbed test could: the prompt was
dropped on every read, and `updateSchedule` is impossible on `v1beta` — the update endpoint rejects
the field. Both fixed;
[#82](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#82).)* It jumped the Sources queue ahead of a third observer because a live re-check found the
API had appeared four weeks earlier, which is the argument for re-checking the quick-links list
before every sources pass rather than once.

**Three items were added 2026-08-25** from the first real session against live Gemini data —
[in-app failure logs](#in-app-logging), [agent extensibility on Gemini](#gemini-agent-extensibility),
and [a Sync reported as missing a new task](#sync-missed-a-new-task) — investigated the same day,
**not reproduced**, with every hypothesis ruled out. The same session shipped both of the first two
and, on the Gemini connector, every fix it made was found by driving the live API rather than by any
test — **three fields present on the wire and unread** (the prompt, the executions array, a failed
run's `error`), plus a schedule verb the API cannot perform. Windows became run history's second
implementer and immediately contributed a fourth of the same shape
([#85](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#85)).
**The standing lesson: a suite that stubs the HTTP client can only ever check Cronsole's belief
against itself** — see the contract-test item [below](#connector-contract-test).

**The largest open item is now the POSIX agent.** *(The light theme and the `env` editor — the
whole 2026-08-15 request block — both shipped 2026-08-24; the theme pass carved out one follow-up,
`--border` needing a second token to meet WCAG 1.4.11.)* *(Per-job encrypted
fields led this list until it shipped 2026-08-21, which unblocked the `NOTIFY` and `SQL` job
types — neither is scheduled.)*

---

<a id="part-ii--completed"></a>

The phases from here down to **🚦 Public release** are what has shipped: one line per item with
its date, and the write-up for anything from 2026-08 onward is in [`CHANGELOG.md`](CHANGELOG.md)
under that date.

---

<a id="foundation--completed-before-the-july-2026-sprints"></a>

## 🧱 Phase 1: Foundation, the MVP build-out (done 2026-07-31)

<details>
<summary>MVP build-out (Phases 0–3, Jan–Jun 2026, archived)</summary>

- [x] Discovery, requirements, architecture, competitive research *(archived locally under `docs/archive/`)*
- [x] **Windows Task Scheduler end-to-end**: .NET agent ↔ Socket.io backend ↔ Prisma/Postgres ↔ React dashboard
- [x] **Dashboard UX**: dark theme, 4 view modes, category chips with counts, selective import, task cloning, Help Center
- [x] **Template library**: two-tier catalog, Apply modal with `{{placeholder}}` parameters
- [x] Auth scaffold (JWT), Docker Compose dev stack, GitHub Actions CI, unit suites across backend / frontend / agent
- [x] Settings page, non-blocking toasts, live connection health *(2026-07-08)*
- [x] Toast migration, honest Sync/Import split, last-synced chip *(2026-07-08)*
- [x] Synced Windows schedules normalized to cron *(2026-07-08)*
- [x] Template library filters, search & grouping *(2026-07-08)*
- [x] Task search on the dashboard *(2026-07-07)*
- [x] Standard dark/light/system theme system *(2026-07-07)*
- [x] Real cron→Windows-trigger conversion wired end-to-end *(2026-07-07)*
- [x] Cronsole-native tasks — backend scheduler, HTTP job executor, connector *(2026-07-07)*
- [x] Run history & failure surfacing *(2026-07-07)*
- [x] Stale-task pruning on sync *(2026-07-07)*
- [x] Agent reconnect resilience *(2026-07-07)*
- [x] Platform selector in the New Task modal *(2026-07-07)*
- [x] Docs restructure + README visual overhaul *(2026-07-08)*
- [x] Post-rename full test sweep — every automated suite green *(2026-07-31)*

</details>

---

<a id="completed--p0-security"></a>

## 🔐 Phase 2: P0, security hardening (done 2026-08-28)

- [x] **`req.user` is resolved from the database, not from the token's claims** — `checkToken` ends
      with a primary-key read of `User` and returns that row's id and email, so a correctly-signed
      token for a **deleted account** no longer stays valid for its whole life (up to `never`, for
      the API token the MCP server holds) and the `email` claim can no longer be stale. The missing
      row is its own `403` — *"This account no longer exists"*, not *"invalid or expired"* — a DB
      that cannot answer is a `503` on the revocation lookup's fail-closed rule, and a revoked API
      token is still refused **before** the read. Costs one indexed read per authenticated request,
      which is the property the `jti`-free browser session was designed to avoid: traded on purpose
      and stated in §9 rather than buried. `verifyToken` — a payload-trusting sibling with no caller
      left — was deleted with it, so `checkToken` is the one door *(2026-08-28)*.
- [x] **API tokens (a) `JWT_EXPIRES_IN`** — defaults to `24h`, validated by probe-signing at boot
      rather than by pattern-matching; login and setup return `expiresIn`; the guide's hand-minting
      instructions are gone *(2026-08-15)*.
- [x] **API tokens (b) a real token surface** — `ApiToken` + `POST`/`GET`/`DELETE
      /api/auth/tokens`, a manager in Settings → Account, 30/60/90 days or never, individually
      revocable. The DB stores the `jti` and nothing else; `checkToken` is one definition shared by
      REST and the Socket.IO handshake and fails closed *(2026-08-15)*.
- [x] Agent WebSocket authentication — pairing-secret HMAC handshake, per-session command signing
      *(2026-07-09)*
- [x] Encrypt `PlatformConnection.config` at rest — AES-256-GCM, migration-free legacy read
      *(2026-07-09)*
- [x] Multi-tenancy route scoping + JWT fail-fast + dev-JWT rotation (IDOR closed) *(2026-07-09)*
- [x] Structured command handling — no `cmd.exe /c` shell wrap *(2026-07-09)*
- [x] Agent config file/env for server URL + WSS support *(2026-07-09)*

---

<a id="completed--p1-correctness--honesty"></a>

## 🎯 Phase 3: P1, correctness and honesty

- [x] **The agent reports its own elevation, and MISSING is bounded by what it can see**
      *(2026-09-11, logged 2026-08-23)*. An unelevated agent enumerates a strictly smaller machine
      with no signal that it is doing so — 86 of 371 tasks on a real one — and reconciliation
      faithfully retired the difference as MISSING. The agent now reports `elevated` on
      `agent:hello`; it lands as a **sibling fact** on connector health (health strip, Sources tab,
      `get_diagnostics`), never folded into the health state; and `WindowsAgentConnector.syncTasks`
      sets `SyncOutcome.partial: true` only on a *positive* `elevated: false` report, reusing the
      `partial`-gates-`reconcileMissingTasks` wiring GitHub's truncated-listing case (#75) already
      had — so a narrowed sync still adds and refreshes rows and retires none. An agent that
      predates the field reports nothing, which reads as unknown rather than a guessed `false`.
      See [troubleshooting #74](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#74).
- [x] **A MISSING set concentrated in whole subtrees vs. scattered attrition** *(2026-09-18, carved
      out 2026-09-11 from the elevation item above)*. `reconcileMissingTasks` now groups its own
      newly-MISSING batch by category and, when most of it sits in one subtree while other tracked
      subtrees came through untouched, adds a warning naming the folder and count to that platform's
      sync result — the same by-hand grouping troubleshooting #74 recommends, run on every sync. A
      **corroborating signal, not a gate**: it was never required to fix #74 (that gate is
      `outcome.partial`, off the agent's own `elevated` report) and it changes nothing about when a
      row flips — it only adds a sentence next to an already-honest flip, on any platform.
- [x] **`Clear N missing` states its scope in words, and its friction scales** *(2026-09-04,
      logged 2026-08-23)*. New `GET /api/tasks/missing/summary` groups the MISSING rows by category
      and counts favorites, collection memberships and secrets across them — everything a re-import
      does **not** restore, since it creates a new row rather than reattaching history. The dashboard
      reads it before the confirm dialog opens: the scope now reads *"Across "Backups" (45), "TPM"
      (32), …"* instead of a bare count, and the count of what's non-recoverable is stated in the
      same message. Past `TYPE_TO_CONFIRM_THRESHOLD` (25) the dialog requires the count to be typed,
      via a new generic `requireTypedConfirmation` option on `useConfirm`/`ConfirmProvider` rather
      than a second bespoke modal — it reuses the Mass Actions console's existing threshold and
      `needsTypedConfirmation` rather than re-deriving one. The route's own comment, previously
      stating the "no confirmation to obtain" premise the roadmap item names as false, now says what
      obtains it and where.
- [x] **`get_task_health` summarized a different population than it listed** — `tier`,
      `includeSystem` and `limit` moved into the route, `counts` taken after the system lens but
      before the tier filter, and the response carries its `scope` *(2026-08-13,
      [#49](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#49))*.
- [x] **`missed-runs` was charged against disabled tasks** — suppressed, not forgotten; a health
      model that penalizes the safe fix pushes people toward the unsafe ones *(2026-08-13)*.
- [x] **The filter chips counted every task while the list showed the filtered ones** — both counts
      now come from `applyTaskFiltersExcept` *(2026-08-12)*.
- [x] **The dashboard reported a folder listing as a sync** — `ConnectorHealth.lastSync` deleted,
      connectors report `lastContactAt`, and `lastSync` has exactly one writer *(2026-08-12,
      [#42](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#42))*.
- [x] **The health strip changed its own height and shoved the page down** — now one scrolling line
      *(2026-08-12)*.
- [x] **`getHealth` asserted HEALTHY from a socket object existing** *(2026-08-11,
      [#40](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#40))*.

<details>
<summary>Earlier completed P1 items</summary>

- [x] Multi-day weekly schedules no longer collapse to one day (`0 9 * * 1-5`) *(2026-07-14)*
- [x] Live-agent smoke test for schedule normalization + midnight-cross day-of-week fix *(2026-07-09)*
- [x] Browser live updates — receive-only `/ui` Socket.IO namespace, push instead of polling *(2026-07-09)*
- [x] Local-time schedule display in the task detail view *(2026-07-09)*
- [x] Filter chips reflect the active view (faceted category + platform) *(2026-07-08)*
- [x] Agent-auth hardening follow-ups — signed trigger, replay guard, session-key overlap *(2026-07-10)*
- [x] Command-handling follow-up — server-side per-token template substitution *(2026-07-10)*
- [x] Backend hygiene — Zod at boundaries, one error middleware, Prisma singleton, batched upserts *(2026-07-10)*
- [x] Remaining QA — integration suite vs real Postgres, Playwright E2E + mock agent, resilience/soak, security audit, dependency remediation, performance baseline *(2026-07-10)*
- [x] `cronsole.ps1 status` probes services instead of ports, and can report `WARN` *(2026-07-28)*
- [x] Dark is actually the default theme, not just documented as one *(2026-07-28)*
- [x] The closed mobile sidebar is out of the tab order and a11y tree below `md` *(2026-07-28)*

</details>

---

<a id="completed--sources"></a>

<a id="completed--sources--connectors"></a>

## 🔌 Phase 4: Sources and connectors

- [x] **GitHub Actions — the first read-only observer** *(2026-08-23)*. Connect a PAT on the
      Platforms tab, watch repositories by URL or `owner/name`, and sync brings in every workflow
      with an `on: schedule` trigger. **Every mutating verb is `unsupported`**, and two of them
      (`run`, `setStatus`) have real APIs behind them and are refused anyway: a `workflow_dispatch`
      run is not the scheduled run, and enabling a workflow is a repository-state change. `create`
      would mean committing to the user's default branch.
      Three things it settled for every observer that follows. **`unsupportedVerbs` is a fixed
      array here, not a getter** — Claude's answer changes with the install, this one is a property
      of the connector's design, and a constant is the honest shape when the boundary really is
      fixed. **Health reads back stored `PlatformCapability` evidence and never probes**, the same
      conclusion Windows and Claude reached by three different routes: `getHealth` polls every 45s
      per open tab, against a 5,000/hour rate limit. And **the repository is the category**, derived
      from the `externalId` (`owner/repo#<workflow id>`, keyed on the numeric id so a renamed file
      or a changed `name:` does not strand the row).
      Two honesty details worth carrying forward: an unreadable workflow file yields
      `schedule: null` **with a reason**, never an assumed cron (troubleshooting #60's shape); and
      a sync where *every* repository failed **throws** rather than returning `[]`, or
      `reconcileMissingTasks` would read one revoked scope as "every workflow was deleted".
      What it is unusually good at: GitHub reports a run's real `conclusion`, so
      `services/taskHealth.ts` scores it on the outcome of the work rather than on "the agent
      accepted a start" — better-founded health than the platform Cronsole controls most. It also
      surfaces GitHub's **silent 60-day inactivity disable** as its own signal.
- [x] **GitHub Actions: watch a whole owner** *(2026-10-23)*. `owners` in the connection config,
      re-expanded **every sync** through `GET /user/repos` (the token is the allowlist), so a new
      repository is adopted without a second gesture. Because the tracked set is only known after
      that call, the connector returns it as `SyncOutcome.trackedCategories`, which outranks the
      synchronous `trackedCategories(config)`; otherwise a plain Sync would filter out every
      expanded repository (#75's shape). A failed or truncated expansion is `partial`.
- [x] **Native job types — scripts (`EXEC`)** *(2026-08-12)*: `StructuredAction {executable,
      args[]}` reused, containerization detected at boot so a task states where it executes, and
      real `ExecutionLog` rows.
- [x] **API / Web Services — resolved as a subtype split** *(2026-08-12)*: a source key is
      `PLATFORM` or `PLATFORM:SUBTYPE`, derived server-side in `services/taskSource.ts`. Platform
      and source are deliberately different things, so the Platforms tab does not split.
- [x] **Claude Code routines — full read/write connector** *(2026-08-13,
      [#50](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#50))*:
      list, create, reschedule, pause and token-free run over the OAuth `/v1/code/triggers` API,
      with the documented per-routine fire token kept as a load-bearing fallback.
      `unsupportedVerbs` became a getter; the credential is read at call time, never stored, never
      refreshed; delete is impossible on both doors, verified by enumeration.
- [x] **Claude Code routines — promoted as far as the documented API allows** *(2026-08-12)*.
      Superseded 2026-08-13 by the above; kept as the record of a documentation search mistaken for
      an API audit.
- [x] **Claude connection config — the Routines panel that makes the connector reachable**
      *(2026-08-12)*: write-only token, re-adding an id rotates rather than 409s, a pasted fire URL
      normalizes to its `trig_` id, removing the last routine removes the connection.
- [x] **A Claude task is its declaration** *(2026-08-12,
      [#47](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#47))*:
      untrack 400s for `CLAUDE_CODE`, disconnecting the routine removes its tasks and history and
      writes no exclusion.
- [x] **Cron→trigger conversion: multi-value hour and minute fields** *(2026-08-13,
      [#51](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#51)
      / [#51a](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#51a))*:
      lists, ranges, step-with-list and the reverse direction all hardened; a lossy conversion now
      rides the **success** of a schedule edit, not only the refusal.
- [x] **The gallery's `describeCron` drops day-of-month values** — returns no reading rather than a
      confident wrong date *(2026-08-13)*.
- [x] **`HealthState` gained `UNKNOWN`** *(2026-08-13,
      [#48](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#48))*:
      "no current evidence" covers both never-checked and expired. Failure evidence ages out at 15
      minutes; connection evidence renews itself; `UNKNOWN` ranks above healthy in any summary.
      Closed all four instances of the shape, including the schema's `@default(HEALTHY)`.
- [x] **A platform-owned name follows the platform** *(2026-10-23)*: GitHub Actions, Vercel, n8n,
      Gemini and OAuth-read Claude rows carry `metadata.nameSource`; sync writes `name` back and
      the rename route refuses with where to rename it. Narrows the 2026-08-12 label rule below,
      whose premise held only for Windows, declared Claude and native rows.
- [x] **Renaming a task** *(2026-08-12)*: DB-only, every platform, `rename_task` over MCP. The
      three-way design fork turned out not to be one — a line of code is evidence that something was
      intended, not that it is reachable.
- [x] **Editing a Cronsole-native job spec** *(2026-08-12)*: `PATCH /api/tasks/:id/job`, an
      `update_native_job` MCP tool, sharing the create route's `buildNativeJob` + `validateJob`.

---

<a id="completed--p2-product-value"></a>

## 🧩 Phase 5: P2, product value

- [x] **Status colour is themeable** — 263 hard-coded Tailwind utilities replaced by `--x` /
      `--x-text` role pairs in `index.css`; light-theme status roles went from 1.67–2.77 to
      5.05–8.65 against a 4.5 AA bar *(2026-08-12)*.
- [x] **Thin the first viewport (desktop + mobile)** — one Filters popover with an active count,
      withheld constraints printed outside it, a scrolling sticky mobile toolbar, a FAB
      *(2026-08-12)*. See Part I for the `--raised` remainder.
- [x] **The Platforms tab grew into a capability matrix** — per-verb Verified / Declared /
      Unsupported over an evidence table, with reachability a property of the **route**
      (`services/platformCapabilities.ts`) rather than of the connector object *(2026-08-12)*.
- [x] **Dashboard health strip** — connection state, last real sync, newest recorded command
      outcome including failures *(2026-08-12)*.
- [x] **Icon-only controls have accessible names** — and the task card stopped being a clickable
      `<div>` *(2026-08-12)*.
- [x] **Screenshot regression coverage** (`tests/e2e/layout.spec.ts`) — split by what each surface
      can honestly assert; Platforms and the Import modal deliberately get no pixel baseline
      *(2026-08-12,
      [#43](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#43))*.
- [x] **In-app help, per control** — a `?` beside fourteen controls, one modal shared with the Help
      Center, `HelpTopic.doc` required, links pinned by `docsLinks.test.ts`, and the new
      `Sources_Guide.md` *(2026-08-12; folded into [`sources/README.md`](https://cronsole.ai-automation-tools.dev/docs/sources.html) and the per-source guides on 2026-11-06)*.
- [x] **Source-first dashboard** — the source bar as the first-level axis, an outer lens that
      survives clicking a view and scopes every view count *(2026-08-12)*.
- [x] **Mass Actions console on the Tools tab — now the only bulk surface** — action-first, plan
      before ask, typed confirmation at ≥25 tasks, chunked at 100 with halt propagation, per-task
      five-outcome report. Dashboard row selection removed entirely *(2026-08-12)*. *Selection
      came back on 2026-11-13 as the dashboard's selection bar, sharing this console's runner — see
      **Dashboard multi-select**; the console stays the scope-first surface.*
- [x] **One Edit button per task, instead of four** — `EditTaskModal`, fields extracted to
      `components/edit/`, prefill and gating in `utils/taskEditing.ts`; one gesture, still three
      routes, reporting per route *(2026-08-13,
      [#52](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#52))*.
- [x] **Cronsole Native pack (6) + Claude Routines pack (5)** — 55 → 66 templates, 7 core, 8 packs,
      shipped with the connector fix that makes them applicable *(2026-08-13)*.
- [x] **The Templates tab reads creatability from the capability matrix** — `CREATABLE_PLATFORMS` is
      gone; `unknown` asserts nothing while it loads *(2026-08-13)*.

<details>
<summary>Windows task management</summary>

- [x] Windows task enable/disable from Cronsole *(2026-07-10)*
- [x] Edit Windows task schedules — signed `task:update_schedule` *(2026-07-10)*
- [x] Edit Windows task actions/settings — signed `task:update` *(2026-07-11)*
- [x] Agent `task:delete` — deletes the real Task Scheduler entry *(2026-07-10)*
- [x] Windows folder selector on apply (`\Microsoft\` refused in agent **and** backend) *(2026-07-14)*
- [x] Full task detail view — parsed Schedule / Action / Settings panels *(2026-07-08)*
- [x] Apply-modal upgrades — editable name, duplicate guard (409), preset chips, schedule preview *(2026-07-10)*
- [x] Untrack — remove from Cronsole without deleting from Windows (+ `TaskExclusion`) *(2026-07-28)*
- [x] System/personal split — server-owned `isSystem` + persisted Personal toggle *(2026-07-28)*
- [x] Import defaults — None/Non-system/All presets, remembered selection, count before the click *(2026-07-31)*
- [x] Saved views — five built-ins + user-named views, URL-backed *(2026-07-31)*
- [x] Task schedule on every card — "Daily at 8:00 AM PDT", raw cron for shapes it won't guess at *(2026-08-11)*
- [x] Favorites — star any task (`TaskFavorite`, per-user, cascades with the row) + a sixth built-in view *(2026-08-11)*
- [x] Bulk enable/disable across all four views *(2026-07-31)*
- [x] Bulk task actions complete — recategorize, untrack, export-selected; the five-outcome convention extracted to one definition *(2026-08-04)*
- [x] Schedule timezone — author and display in your own zone, storage stays UTC *(2026-07-31)*
- [x] `createFolder` on `POST /api/tasks` + MCP `create_task` — opt-in, signed, reports what it created *(2026-08-04)*

</details>

<details>
<summary>Templates & catalog</summary>

- [x] Template library UI — search, faceted OS + category chips, type toggle, grouping *(2026-07-10)*
- [x] Templates honesty pass — fake `upvotes` removed, "Compatible with" framing, Tier-B parameterized *(2026-07-10)*
- [x] Template view selector (Grid / List / Kanban) *(2026-07-10)*
- [x] Template Resources menu *(2026-07-10)*
- [x] Favorite templates — per-user `TemplateFavorite` + Favorites filter *(2026-07-11)*
- [x] Tags model — free-form `tags String[]`, carried registry → DB → export *(2026-07-13)*
- [x] Template import/export + agent authoring *(2026-07-13)*
- [x] Save task as template *(2026-07-13)*
- [x] Developer Pack — 9 templates *(2026-07-13)*
- [x] AI Pack — Claude Code (4) + Codex (3) *(2026-07-13)*
- [x] Export existing tasks — Windows → XML (UTF-16 LE + BOM), native → JSON *(2026-07-13)*
- [x] One unreadable template no longer empties the whole hosted catalog *(2026-08-15, [#58](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#58))*
- [x] Template registry — schema + ADR, catalog behind an interface, static registry + remote source, hosted, runtime refresh, prune-on-sync *(2026-07-13 → 2026-07-14)*. The optional **index signing** follow-up is its own open item in Part I.
- [x] Registry publishing is automatic and checked *(2026-08-19)* — merging to `main` mirrors the artifact (`publish-registry.yml`); a daily **Registry drift** workflow compares the live host to the committed artifact by id and sha256; `publish-registry.ps1` refuses to publish from a branch that is not up-to-date `main` *([#68](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#68))*.
- [x] The front door is automatic and checked too *(2026-08-19)* — `publish-frontdoor.yml` mirrors the gallery page to `cronsole-site` on merge (refusing when the target has lost its `CNAME`), and **Front door drift** compares served sha256 at *both* hosts daily. Same branch guard on `publish-frontdoor.ps1`. Its first real run found the page was CRLF on Windows and LF everywhere it is served *([#69](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#69))*. **Both published surfaces are now covered; nothing in this area is left manual.**

</details>

<details>
<summary>Tools tab, backup & restore</summary>

- [x] Tools tab — bulk export/backup + Connect Pack downloads *(2026-07-28)*
- [x] Restore tasks from an export — signed `task:import`, plan-before-write, four outcomes *(2026-07-28)*
- [x] Run history export (CSV) + automation health score *(2026-07-28)*
- [x] Schedule tester — shows what you asked for **and** what will actually run *(2026-07-31)*
- [x] Richer execution analytics — failure trend, duration trend, idle-task list *(2026-07-31)*
- [x] Live browser click-through of Execution analytics + the Import-defaults modal — four defects found and fixed *(2026-08-11)*

</details>

<details>
<summary>Other P2</summary>

- [x] Failure notifications — generic / Discord / ntfy webhooks *(2026-07-10)*
- [x] User resources & onboarding — Help Center walkthrough + first-run banner *(2026-07-13)*
- [x] Cronsole-native schedule editing *(2026-07-13)*
- [x] Settings runtime backend-URL override *(2026-07-13)*
- [x] Self-heal tasks no longer flash a PowerShell window + self-heal dedup *(2026-07-13)*
- [x] Empty `\Cronsole\` scheduler folder auto-pruned on last-task delete *(2026-07-13)*
- [x] On-demand elevated agent republish task *(2026-07-14)*

</details>

---

<a id="completed--p3-expansion"></a>

## 🌱 Phase 6: P3, expansion

- [x] **MCP delete is native-only, and archives before it destroys** *(2026-08-13)*: `delete_task`
      wraps `DELETE /api/tasks/:id/native`, which 400s every other platform — so **no MCP verb can
      destroy an artifact on the machine**. The archive is written first and the delete refuses if
      it fails; it lands in `DeletedTaskArchive` with the last 20 `ExecutionLog` rows and no cascade
      from `Task`. The env gate stays shut by default.
- [x] **Claude Code connector** — no longer an experimental scaffold *(2026-08-12, completed
      2026-08-13)*. See Sources above.
- [x] **Remote access tooling** *(2026-08-15 → 2026-08-17)*: `proxy/Caddyfile` + the `proxy` and
      `remote` Compose profiles bound to `127.0.0.1:8080`; same-origin frontend builds; a Cloudflare
      Tunnel profile plus Access instructions and `TRUST_PROXY`; and the `VITE_DEV_TOKEN` leak found
      while verifying it, gated on `import.meta.env.DEV` and guarded by `check-bundle-secrets.mjs`
      *([#55](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#55))*.
- [x] **Suite embed contract v1** *(2026-11-17)*: `?embed=1` in a frame hides the brand and the
      theme switch, posts `ready` / `route` and takes `theme`, only with the origins in
      `VITE_FRAME_ANCESTORS`, which the dev and preview servers also send as CSP `frame-ancestors`.
      Promptbook and Project Hub follow the same contract; the shell that hosts all three is next.
- [x] **Automation health score** *(2026-07-28)* and **the Schedule tester**, the cheapest slice of
      the dry-run lab *(2026-07-31)* — two of the ★ product bets.

<details>
<summary>Earlier completed P3 items</summary>

- [x] MCP server — thin stdio wrapper over the REST API, 5 tools at first ship *(2026-07-13)*
- [x] MCP surface expansion — `create_task`, `list_folders`, 7 management verbs, tiered destructive gating *(2026-07-15)*
- [x] `untrack_task` on MCP, ungated *(2026-07-28)*
- [x] MCP test suite + CI enforcement *(2026-07-15)*
- [x] Frontend refactor — five slices, `Dashboard.tsx` 1,830 → 248 lines *(2026-07-13)*
- [x] Template gallery site — gallery frontend, core/extended split, whole-pack download, search + filters *(2026-07-14 → 2026-07-28)*
- [x] `convert_schedule` fallback warning names the resulting frequency *(2026-07-15)*
- [x] Split the `0.7` confidence score — `lossy: 'approximated' | 'replaced'` *(2026-07-16)*
- [x] Reconcile vanished tasks to `MISSING` instead of hard-deleting *(2026-07-16)*
- [x] Per-command nonce on signed agent commands *(2026-07-15)*
- [x] `run_task` on a disabled task reports the reason instead of a 15s timeout *(2026-07-15)*
- [x] Sweep for literal control bytes in source + CI `repo-hygiene` guard *(2026-07-16)*
- [x] Bulk-clear MISSING tasks *(2026-07-25)*
- [x] Surface that un-imported tasks exist *(2026-07-27)*

</details>

---

<a id="shipped-2026-08-15--2026-08-17"></a>

<a id="shipped-2026-08-15--2026-08-18--the-current-sprint"></a>

## 🏃 Phase 7: The August sprints, 2026-08-15 → 2026-08-26 (done 2026-08-26)

### Shipped 2026-08-26 — the ownership default, and a calendar

#### 🟢 System tasks are hidden by default again *(2026-08-26)*

`openingFilters` hard-set `system: 'include'` on every bare dashboard URL, which silently overrode
**Show system tasks** — so 257 of 352 rows on a real machine belonged to Windows and no preference
could change it for good. The opening view now **reads** that setting; it has a switch of its own
under Settings › Dashboard defaults; and the dashboard prints a line above the list naming the
number it holds back with a link to the switch. A seventh built-in view, **Mine**, ships with it so
the default combination still lights a named chip instead of *Custom*. Half of the "two vestigial
toggles" open item is now closed — *Show disabled tasks* stays overridden, because the status lens
already discloses itself with an `N inactive hidden` chip.

#### 🟢 Calendar view — the fifth layout *(2026-08-26)*

Grid, List, Kanban and Schedule all answer *"what do I have"*. The calendar answers *"what happens
next Tuesday"*, which none of them could: the Schedule timeline orders by **next** run, one instant
per task, so a weekday task appears once and the shape of a week is invisible.

Month (a fixed six-week grid) or Week, over the slice you are already in — every filter, the rail,
the search box and the ownership lens still apply, because a calendar is a *layout*, not a second
question. New route **`GET /api/tools/occurrences`** walks the stored UTC cron
(`services/occurrences.ts`); it takes **no timezone**, because which calendar *day* an instant lands
on is the browser's arithmetic and stays at the edge with every other conversion.

Two things it refuses to do quietly. A task it **cannot** place — a logon-triggered Windows task, a
workflow whose schedule could not be read — is listed under the grid **with its reason** rather than
omitted, because a silently missing task is indistinguishable from a deleted one. And a task firing
every five minutes has thousands of runs in a six-week grid, so the walk stops at a cap and reports
*where* it stopped: the grid says how many tasks were cut short and points at Week, rather than
rendering a half-empty month that reads as *"it stopped running"*.

### Shipped 2026-08-25 — logs, extensibility, and one investigation

#### 🟢 Launcher tasks audited — one removed, one added *(2026-08-25)*

A read-through of the three `\Cronsole-Stack\` scheduled tasks, prompted by a plain *"are these still relevant?"*. Two were fine. The third, **`CronsoleAgent`**, was doing something different from what its name, its description and two docs all said — and the agent-restart gesture those docs prescribed was **a no-op that reported success**, verified by running it (same pid before and after both halves).

Removed it; moved its one unique job (starting the Docker engine) into `cronsole.ps1 up`, which is the thing that runs every 5 minutes rather than only at logon; and added **`CronsoleRestart`**, an on-demand elevated `cronsole.ps1 restart`. Net one fewer task, a Docker engine that now self-heals, and a restart path that exists. Verified end to end: the old gesture left the agent on pid `40700` through both halves, the new task moved it to `6428`, and the restarted agent enumerates **375** tasks against **289** from an unelevated shell — so the #74 case it was always supposed to fix now actually is fixed. Root cause was **two registrars owning one task name** with incompatible actions; the standing rule is one owner per task name, and read a task's *action* rather than its description. ([#86](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#86), [startup-task README](../scripts/startup-task/README.md))

#### 🟢 Requested 2026-08-25 — logs shipped, extensibility researched, one sync investigated

Three items from the first real session with Gemini API Triggers on live data, **all three closed
the same day**. In-app failure logs shipped across every source that can answer. Agent
extensibility was researched by driving the API — the answer is yes, with the product question
written down rather than guessed. The third was reported as a defect and did not reproduce; it is
kept as a record of what was eliminated, plus the one missing number that would have answered it
without a live repro.

<a id="in-app-logging"></a>

##### 1. ✅ In-app logging — shipped 2026-08-25

**Shipped the same day it was asked for.** Built as a per-connector capability on the run-history
verbs rather than as one feature, because the failure detail lives somewhere different on every
source — and on one of them, nowhere at all.

| Source | Where the detail comes from now |
|:---|:---|
| Windows | **New `task:history` agent verb** reading `Microsoft-Windows-TaskScheduler/Operational` — Windows' own sentences, the exit code, and the action that produced it. Needs an agent republish |
| Gemini | The interaction transcript (already shipped) |
| GitHub Actions | The **jobs** endpoint — ordered steps and conclusions, so the failing step is named — plus a link to github.com for raw console output |
| Cronsole-native | `ExecutionLog.log`, already in the app and already redacted at write time by `executeJob` |
| Vercel | **Nothing, permanently.** It publishes no cron run history, and a source that cannot answer renders nothing rather than an empty box |

Three rules it had to keep and did: two switches that make a healthy thing look dead each got a
third state (`historyEnabled` true/false/null; an optional verb's timeout is not health evidence);
`PlatformRunOutput.facts` is free-form and printed rather than parsed, so no source's vocabulary
became the shape; and the redaction question was answered by **not storing anything** — Cronsole
redacts what it writes, never what the platform already shows you, and storage is what would create
new exposure.

**The original ask, for the record:**

| Source | Where the failure detail lives today |
|:---|:---|
| Cronsole-native | `ExecutionLog.log` — **already in the app**, on the Run History tab |
| Windows | `lastTaskResult`, an exit code and nothing else. The real output is in Event Viewer |
| Gemini | The interaction transcript, **now** reachable (shipped 2026-08-25) but only there |
| GitHub Actions | The workflow run's logs, on github.com |
| Vercel | Nothing — no cron run history is published at all |

So this is not one feature, it is a **per-connector capability** and it should be built the way
run history just was: an optional connector method, `unsupported` by absence, with the UI
rendering nothing rather than an apology where a source cannot answer. `getRunOutput` is already
that shape and is the natural place for it to live — a failed run's error output *is* what the run
produced.

**The rules it has to keep**, all of which already exist and all of which this is a chance to
break:

- **A source that cannot report failure output must say so, not show an empty box.** "This run
  logged nothing" and "this platform never publishes logs" are different facts. Vercel is the
  permanent case.
- **Absence of evidence is `unknown`, never `ok`** — a failure with no retrievable detail is still
  a failure, and the panel must not imply the run was fine because the log is empty.
- **Never merge populations.** Cronsole's own `ExecutionLog` and a platform's log are two sources,
  the way run history is two groups.
- **Redaction is not optional.** `executeJob` already redacts `${secret.NAME}` values out of the
  native log at the one point every job type funnels through; anything that surfaces a *platform's*
  log has no such chokepoint, and a Windows task's stderr or an agent transcript can contain
  whatever the user's script printed. Decide the redaction story before the render, not after.

**Open question:** does this need a store at all? Run history proved that a live read per opened
run is enough and avoids a second copy of somebody else's data going stale. Failure output is
probably the same — except that a platform's log retention is finite, which is the one argument
for capturing it at sync time. Do not build the store until a real retention window bites.

<a id="gemini-agent-extensibility"></a>

##### 2. 🔬 Giving a Gemini trigger MCP servers and tools — researched, reading shipped 2026-08-25

**The question:** the trigger Cronsole creates runs a bare managed agent. Can a user give it more —
MCP servers, skills, tools, a network allowlist?

**Answered by driving the API**, because this connector's documentation has now disagreed with the
wire five times (#82, #83, and three more below). The method is worth reusing: Google validates
unknown parameter *names* before field *values*, so a request carrying a deliberately invalid
schedule is a free oracle — an `Unknown parameter 'x'` answer proves a field is not accepted, any
complaint about the schedule proves it is, and **nothing is created either way**.

**Yes — tools are fully supported on a trigger's interaction.** The API enumerates its own list when
given a bogus type, which is a better source than any document:

```
filesystem · file_search · google_maps · bash · computer_use · mcp_server
url_context · code_execution · google_search · tool_search · function
```

**MCP is a first-class tool type**, exactly the thing that was asked for:

```jsonc
"interaction": {
  "agent": "antigravity-preview-05-2026",
  "input": "…",
  "tools": [
    { "type": "mcp_server", "name": "weather", "url": "https://example.com/mcp",
      "headers": { "Authorization": "Bearer …" }, "allowed_tools": [ /* objects, not strings */ ] },
    { "type": "function", "name": "f", "description": "…", "parameters": { … } }
  ],
  "environment": { "type": "remote", "network": { "allowlist": [ { "domain": "example.com" } ] } }
}
```

**What the documentation gets wrong**, all three found by probing and all three the kind that fail at
runtime rather than at review:

| Docs say | The wire says |
|:---|:---|
| `environment.network.allowed_domains` | `Unknown parameter` — the field is **`allowlist`** |
| `allowed_tools: ["tool1", "tool2"]` | *"Expected an object, got string"* |
| `skills` are a concept | `Unknown parameter 'skills' at 'interaction'` — **there is no skills field** |

**Still unknown:** the shape of an `allowed_tools` element. It is an object, and it is not `name`,
`tool` or `tool_name`. One more probe settles it whenever this is built.

---

**So the technical answer is yes, and the product question is the hard half.** Two standing rules
point in opposite directions here, and this is the first feature where they actually collide:

- **Cronsole creates the plainest environment the API accepts and never guesses one.** Widening what
  an autonomous agent may reach is explicitly not a default a task manager picks on someone's
  behalf — the same rule that keeps `repositoryUrls` undefaulted for Claude.
- **An agent that can reach nothing is often the wrong tool for the job**, demonstrated the same day:
  a trigger asked to email a report finished `completed` having only written a file to a sandbox with
  no mailer, and narrated the limitation in its own output. Nothing in Cronsole said so.

**The credential problem is the one to solve first, and it is not new.** An MCP server's `headers`
carry bearer tokens, so a tools editor is a form that accepts a secret — the shape
[ADR 0003](adr/0003-per-job-secrets.md) already answers for native jobs: store a **reference**
(`${secret.NAME}` → `TaskSecret`, AES-256-GCM, no read path), never the value, and never in
`metadata`, an export or an archive.

**With one difference that must be stated rather than designed around:** a Gemini trigger lives on
*Google's* side, so the header value is sent to Google at create time and stored there. Cronsole can
avoid holding the secret; it cannot avoid **handing it over**. Any UI for this has to say that
plainly at the point of entry, because "Cronsole stores a reference" would otherwise read as "the
token stays here", which is false.

**Recommended shape when built** — explicit, per-trigger, never inherited, never defaulted, and
visible on the task afterwards so nobody has to open Google's console to find out what an agent can
reach. It is `updateAction`'s missing form, which is the verb currently absent for exactly this
reason: an editable prompt, agent, tool list and allowlist are one form, and building half of it is
worse than none.

**Read-only surfacing shipped 2026-08-25.** A Gemini task now shows a **What this agent can reach**
section — the tool list and, separately, the network allowlist — so a trigger carrying a shell and
three MCP servers no longer renders identically to one that can only think. Credentials cannot appear
there: an MCP server's `headers` are never read, so the token is absent from the parsed object rather
than removed from it later.

**Creating with tools shipped 2026-08-25, with rotation.** The New Task form's Gemini arm has a
collapsed *Tools and network access* section — the nine built-in tools, MCP server rows, and a
separate domain allowlist — and nothing is selected by default, so a trigger created without opening
it is byte-identical to one made before.

The credential decision landed as **use once, store nowhere**: the token goes into the create call
and Gemini holds it from there, which the form states where it is typed. `TaskSecret` was the
alternative and was rejected on lifecycle rather than caution — the value is needed exactly once, so
storing it would mean holding a credential Cronsole has no further use for.

**Rotation is therefore a recreate**, and is named that everywhere: `rotateCredentials` builds the
replacement before removing the original, inherits a paused status, and the route rekeys the existing
row so run history, favourites and collections survive the new platform id.

**Still not built: editing a trigger's prompt or schedule** — `updateAction` and `updateSchedule`
remain absent for the same API reason, and the rotation path is the shape any future edit would have
to take.

**The original ask, for the record:**

<a id="sync-missed-a-new-task"></a>

##### 3. 🔍 A Sync that appeared to miss a new task — investigated 2026-08-25, not reproduced

**Reported 2026-08-25.** A new Windows task appeared in `\AI-Maintenance\` — a folder Cronsole
already tracks — and pressing **Sync** did not bring it in. **Add tasks from this machine** (the
discovery modal) did, immediately.

**Investigated the same day. The documented behaviour holds and every hypothesis was ruled out**,
so this is kept as a *record*, not as an open defect: if it recurs, start from here rather than
from scratch.

**The repro that did not reproduce it.** Tasks were registered from PowerShell — outside Cronsole
entirely — then a plain `POST /tasks/sync {"scope":"tracked"}` was pressed once:

| What was created | Result |
|:---|:---|
| Daily task at `\` | **Synced in** |
| Daily task in `\AI-Maintenance\` | **Synced in** |
| **Logon** task in `\AI-Maintenance\` (no cron at all) | **Synced in** — `schedule: null`, `trigger: null` |

So a plain Sync adopts a new task in an already-tracked folder within seconds, **including one with
no cron form**, which was the leading hypothesis and is wrong.

**Ruled out, with the evidence:**

- **The cron/trigger shape.** See the table — a logon-triggered task synced in fine.
- **A `TaskExclusion`.** The only two on Windows are `\Cardstock\Cardstock Weekly Roadmap` and
  `\Cronsole\Cronsole Roadmap Routine`, both from 2026-08-18.
- **The folder not being tracked yet** — the case a plain Sync genuinely cannot handle.
  `\AI-Maintenance\` has been tracked since **2026-07-15**, and picked up new tasks on 07-20, 07-27
  and 08-21, so its include-set was never empty.
- **A failed or partial sync.** `PlatformCapability` for `WINDOWS_TASK_SCHEDULER` / `sync` has
  `lastFailureAt: null` — it has never failed.
- **The include-set pipeline**, read end to end: the Sync button posts `{ scope: 'tracked' }`;
  `trackedCategories` derives folder names from stored **paths** (not renameable `category`
  labels); the filter matches on `extractCategory`; `upsertTasks` creates whatever survives,
  cron or not.

**What the data does show:** two rows share the timestamp `2026-08-25T17:18:25.188Z` —
`Start Gods-Eye-View (logon)` *and* `Stop Gods-Eye-View (manual)`. One instant for both is the
discovery modal writing them together.

**The only explanation left consistent with all of the above is ordering** — the tasks did not yet
exist on the machine when that Sync enumerated. Plausible, and unprovable after the fact. It is
recorded as the surviving hypothesis, not as a finding.

**The one change that would settle it next time**, and the reason this entry stays open at all:
a sync reports `count` (rows upserted) and `untracked` (tasks outside the include-set), but never
**how many tasks the platform reported in total**. Those three numbers together distinguish *"the
agent never saw it"* from *"the filter dropped it"* from *"it was already there"* — and today the
first two are indistinguishable from the outside, which is exactly why this took a live repro to
answer instead of a log line. `SyncOutcome.notes` already exists for precisely this kind of
coverage statement (#75), and the Windows connector is the one source that says nothing in it.

**Also found while digging, and worth more than the original report:** Prisma's `startsWith`
compiles to a Postgres `LIKE`, where **`\` is the escape character** — so
`startsWith: '\\AI-Maintenance\\'` silently matches **nothing**. Every Windows `externalId` is a
backslash path, so any query filtering them that way returns a confident empty set that looks
exactly like a correct answer. The same shape as #83's empty array: the most dangerous successful
response there is. Filter in JS, or match on a segment without separators.


#### 🔴🔴 Top priority — requested 2026-08-15

Four items were requested directly after the dashboard IA redesign landed. **Three shipped** —
collections, the native job types, and the phone verification (see
[Part II](#shipped-2026-08-15--2026-08-17)); the fourth, per-job encrypted fields, shipped
2026-08-21 as [ADR 0003](adr/0003-per-job-secrets.md), and the `env`-editor remainder that work
carved out shipped 2026-08-24. **The themes shipped the same day, so this block is closed** — see
the two entries below for what measuring them turned up.

- [x] **An `env` editor for `EXEC` and `SCRIPT` jobs** — shipped 2026-08-24 *(carved out of per-job
      secrets, 2026-08-21)*. One **Environment** control shared by both types, `NAME=value` per line
      or JSON, `#` and blank lines dropped so a pasted `.env` block works. Backend needed nothing:
      `buildNativeJob` and `validateEnv` already carried `env`, and `secretRefsIn` already read
      `payload.env` — the field was reachable through the API and MCP the whole time and had no
      control in the app. `${secret.…}` is legal in a value and **unrepresentable** in a name
      (the parser mirrors `SECRET_NAME_RE`, so the illegal case cannot be typed rather than being
      typed and refused at 3am). `discardedByTypeSwitch` now reads the *target* type too, because
      `env` is the one field EXEC and SCRIPT agree about and so survives that pair's conversion
      and no other.
      **What building it found**, both the [#20a](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#20a) second-definition
      shape: `EditTaskModal` carried its own completeness check that knew two job types, so
      **every edit to a script or check task was blocked by "A command is required."** over a
      field those types do not have; and the null-payload refusal was hard-coded to the headers,
      so an unreadable env on a script job reported a headers problem on a type with no headers
      ([#76](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#76)).
      Both now go through the shared `nativeJobIncomplete` / `nativeJobUnreadable` pair — which
      also closed the create form's half (unreadable headers posted a literal `job: null`) and a
      third disagreement it exposed: the browser refused a `${secret.WEBHOOK_URL}` URL the API
      accepts and the guide recommends.
      **Verified live, not only in the suite** — `frontend/tests/e2e/native-job-env.spec.ts` drives
      the real form against a real backend and reads the stored job back, on both the create and
      the edit path. The unit suite could never have caught the gap this closed: `buildNativeJob`
      handled `env` the whole time and nothing in the browser sent it, which is green from both
      sides.

- [x] **Fix the themes — light first** — shipped 2026-08-24. The hypothesis recorded here was
      right, and measuring first is what found the rest: **26 pairs were below the WCAG AA bar
      across both themes**, not only in light.
      **The structural fault was the one predicted.** Light ran `background 100% → surface 95% →
      raised 98%`, putting a *raised* panel at 1.04 against the page — flatter than the `surface`
      card it sits above (1.12) and very nearly invisible. Light is now the **mirror** of dark:
      the same separations, in the only direction available when the page is white. Dark
      1.05/1.16/1.27, light 1.07/1.14/1.25. The old comment defended the inversion as "lifted
      rather than sunken", which is a real concern and the wrong trade — on a white page every
      step away from the background is darker, so "lifted" cannot be expressed as "lighter" and
      the honest choice is a step you can see.
      **What measuring found that guessing would not:** `subtle-foreground` — the 10px uppercase
      label above every form field, 338 sites — failed AA on *every* surface in **both** themes
      (3.27 dark, 2.89 light). White on the green **Run now** fill was 2.59 and white on the red
      destructive-confirm fill 3.78. Amber and sky were invisible as *dots* in light (2.14, 2.85)
      — a status dot has no text beside it, so it is non-text UI at 3:1. `muted-foreground` had to
      move with `subtle-foreground` in light or the two collapsed to one weight.
      **The bars are now a test, not a review** (`frontend/src/__tests__/themeContrast.test.ts`,
      65 assertions): it parses `index.css` and measures every pair, so a future value cannot
      regress quietly. It also pins `:root === .dark`, because a drift there flashes the wrong
      palette before hydration on every cold load and nothing fails. Baselines regenerated; the
      `-text` / accent split and "a shared hue is not a shared role" both held throughout — no
      component changed, exactly as scoped.



### Shipped 2026-08-24 — source onboarding

Four of the five [2026-08-24 requests](#sources-onboarding). The fifth — GitHub Actions' live
verification pass — is still open above, narrowed to the half that needs a token.

- [x] **A fresh install shows two sources, and the rest are opt-in** *(2026-08-24)*. Windows Task
      Scheduler and Cronsole-native; Claude Code and GitHub Actions are added from **Explore
      sources**. Visibility is the union of `settings.shownSources`, the platforms holding tasks and
      the platforms with a connection — one definition in `utils/sourceVisibility.ts`, shared by the
      rail and the Sources tab so "connected but hidden" cannot come to mean two things. A **show**
      list rather than a hide list, so a platform added to Cronsole later arrives opt-in with no
      migration. A source holding tasks cannot be hidden and its switch says which tasks are holding
      it; connecting one shows it without a second gesture.

- [x] **The Platforms tab is the Sources tab, with Explore and Manage in the rail** *(2026-08-24)*.
      The tab already held the capability matrix, both hand-composed connection panels and the quick
      links — it *was* the sources screen under a name that described the code. Rebuilt as **Your
      sources · Available · Quick links · Add a custom source**, rather than a second screen about
      the same four platforms. Two `RailAction` buttons under the rail's Sources tree deep-link into
      it (`?focus=`); **Add a custom source** lives on the screen, because three controls in a 240px
      rail is furniture and Explore/Manage are two views of one list. `/platforms` redirects.

- [x] **The Sources tab is three views, split on `configured`** *(2026-08-24, same day as the rename)*.
      The first pass kept the old seam — *Your sources* meant **listed in the sidebar**, so an added
      but unconnected source sat among the working ones wearing a grid of unproven capability chips
      and the words *Not connected*. That is the state with the most to do and the screen described
      it worst. Now **Connected · Available · Quick links**, with `?focus=` selecting a view rather
      than smooth-scrolling to an anchor (`yours` kept as an alias). `sourceVisibility` is untouched
      and still owns the sidebar; the tabs read `configured` and only the per-card eye switch reads
      `shown`, because collapsing the two would make *adding* a source *connect* it. *Available*
      leads with added-but-unconnected, and each such card states what would connect it
      (`sourceSetupHint`) — a panel to open for the two hand-composed sources, a sentence and no
      button for the two that connect themselves. Connected cards lead with the summary and put the
      chips and the evidence table behind one disclosure; **`healthReason` and any regressed verb
      still break out on the card**, since collapsing must never make the screen quieter when
      something is wrong. `sourceIcon` / `platformAccent` hoisted into `platform.ts` so the rail and
      the tab draw one identity. Quick links became a tile grid whose remove control is **rendered
      rather than revealed on hover** — a hover-only control does not exist on a phone — and shows a
      link's host instead of a URL that truncated into an ellipsis. Covered at 375px by a new
      Playwright case over all three views.

- [x] **Quick links moved out from under the matrix, and onto the account** *(2026-08-24)*. Their own
      view on the Sources tab, kept apart from the real sources and still carrying *"nothing is read
      or written"*. They were in `localStorage` under `cronsole_platform_links` — the pre-`UserPreference`
      shape, so one install kept two lists across two origins — and are now part of the synced
      settings document, migrated on first load (`utils/quickLinks.ts`, which clears the legacy key
      so it cannot become a second source of truth). Any link is removable now, not only added ones,
      and the defaults are restorable.

- [x] **A source declares whether it is a controller or an observer** *(2026-08-24)*.
      `PlatformDescriptor.access`, served on the matrix and read by the Sources tab and
      `list_platforms`. **Declared, not counted from the cells** — a finished read-only connector and
      one whose write verbs are merely unbuilt produce the same row of refusals, and only one is
      worth waiting for. GitHub Actions' struck-through cells now carry the sentence that says they
      were chosen. Of its three refusals only `setStatus` is named as a candidate to unlock, with
      its own scope and its own confirmation, and that is written in the guide rather than legible
      only from the connector.

- [x] **Adding a source has a contributor document and a proposal template** *(2026-08-24, ahead of
      going public)*. The Sources Guide section below was written for a *user* and the panel linked
      into the middle of it, so a developer arriving to build landed in a page about something else.
      [`docs/contributing/Adding_A_Source.md`](contributing/Adding_A_Source.md) is the canonical
      version: the shape decision, the contract with its reasons, the ten-file build order (the four
      frontend steps fail no test when skipped, which is why they are numbered), which connector to
      copy, what gets declined, and what to put in the PR. A
      [source proposal issue](../.github/ISSUE_TEMPLATE/new_source.md) comes first and asks the four
      questions that decide whether it is worth building — shape, auth surface, *cannot* vs *not
      yet*, and whether the platform reports run outcomes.
      **Deliberately no scaffold or template connector**: a file nothing compiles against drifts from
      the interface, so the doc points at `VercelCronConnector` — real, tested, and the smallest
      complete one. Nothing was duplicated — the guide keeps its user-facing half, and the skill
      checklist routes to the doc and states that the doc wins.

- [x] **The Sources Guide says how to add a source** *(2026-08-24)*. New *Adding a source* section —
      the three shapes (controller · observer · quick link), what a connector must answer, where each
      piece of code goes, what will not be accepted, and what to put in the PR — plus *Choosing which
      sources you see*. The **Add a custom source** panel links to it, and says outright that a source
      is compiled in rather than a plugin, so the honest path is a pull request that may be declined.

- [x] **A watched GitHub repository could never be adopted by a plain Sync** *(2026-08-24, found by
      the live pass on its first run)*. `scope: 'tracked'` built its include-set from
      `TaskService.trackedCategories` — the categories of stored **rows** — for every platform. That
      encodes the Windows gesture: you pick a folder in the discovery modal, and the rows are the
      only record you did. GitHub records it in `PlatformConnection.config` instead, so a freshly
      watched repository had no rows, the set came back `[]`, every workflow it read was filtered
      out, and Sync reported success on every press. **No escape hatch either** — the discovery modal
      talks to the Windows agent. Fixed with an optional `PlatformConnector.trackedCategories(config)`
      the route asks first, implemented by the GitHub connector as its watched repositories, so the
      platform-specific half stays in the connector layer. Inclusion only: it never clears a
      `TaskExclusion`, or a refresh would undo a deliberate untrack.
      ([#75](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#75))

- [x] **A sync reports what it *looked at*, and a partial view retires nothing** *(2026-08-24,
      straight out of the confusion the fix above left behind)*. `SyncOutcome` gained `notes`
      (coverage — success information, obeys `toastOnSuccess`), `warnings` (never suppressible, the
      untracked sentence's rule) and `partial`. A bare `TaskInfo[]` stays legal, so three connectors
      are untouched. The reason: **"found nothing" and "looked at nothing" render identically** — a
      repository whose workflows are all push-triggered imports zero and is working perfectly, which
      is the same empty screen as a broken sync. `partial` generalizes #74's rule off the agent: a
      truncated listing or one unreadable repository is a *narrowed reader*, so
      `reconcileMissingTasks` is skipped rather than retiring what it could not see. That protection
      previously existed only by accident — a truncated read threw, but only when it also happened to
      find nothing scheduled. Surfaced in the sync toast and by `sync_tasks`.

- [x] **`list_platforms`' tool description stopped teaching a stale boundary** *(2026-08-24, carved
      out of the [2026-08-13 follow-ups](#follow-ups-2026-08-13))*. It still said Claude Code reports
      `create` and `setStatus` as unsupported "because Anthropic exposes exactly one routines
      endpoint"; the matrix has reported both as `verified` since OAuth mode landed. It now says the
      answer depends on the install, and explains `access` — which is the more useful thing for an
      agent to read before planning work.

### Shipped 2026-08-23

- [x] **A committed `.env*` file cannot quietly grow a secret** *(2026-08-23, from the cross-repo security audit)*. The audit flagged `frontend/.env.remote` as tracked. The value in it is public by construction and the file is a real build input, so untracking it — the suggested remediation — would have removed a build input and left the actual hazard untouched for the three `.env.example` files that must stay tracked. New `scripts/check-tracked-env.mjs` in the `repo-hygiene` CI job instead makes the `.gitignore`'s *“Keep it that way”* enforceable: unlisted tracked `.env*` paths are refused, `.env.remote` is pinned to `VITE_API_URL=same-origin`, example values must be placeholders, and every tracked env file is scanned for credentials. Credential patterns are now one shared definition (`scripts/secret-patterns.mjs`) with the build-output guard. See [DESIGN_NOTES › Security](DESIGN_NOTES.md#security).

- [x] **Preferences follow the account, not the browser** *(2026-08-23, reported from the
      Tailscale URL)*. `localStorage` is scoped to an **origin**, so the same install reached at
      `localhost:8080` and at a Tailscale name handed one person two stores — and the source rail
      was drawn from both kinds of storage at once. Collections and favorites are rows and crossed
      over; **rail pins and saved views did not**, which reads as a bug rather than as a boundary
      because both halves render in bands that look alike on purpose. The whole `cronsole.settings`
      blob now syncs through **`UserPreference`** — one JSON row per user, `userId` as the primary
      key so a second row is unrepresentable — behind `GET` / `PUT /api/preferences`.
      **The server stores it and never reads it**: a server-side `Settings` schema would be a
      second definition of a shape the frontend owns, and its drift is silent (a backend one
      release behind strips a field a newer browser just wrote). The boundary checks are only *is
      it an object* and *is it under 64 kB* — under Express's 100 kB default, so ours is the error
      that fires. **The client hydrates before it may ever push**, and a browser holding untouched
      defaults does not seed, so opening the dashboard once on a phone cannot flatten a curated
      desktop; `data: null` (never stored) and `{}` (stored defaults) are different answers and the
      client acts on the difference. Settings → Data & reset reports Synced / This browser / Not
      synced, as a **readout with no repair button** (the `/doctor` rule). Theme, the API-origin
      override and the session token stay per-browser deliberately — they describe the device, and
      theme is additionally read before login.
      **Known limit, not scheduled:** two devices editing at once resolve by recency over the whole
      document, never field-by-field, and there is no live push between open tabs — a second device
      picks up changes on its next load.
      ([troubleshooting #72](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#72))

- [x] **`/doctor` can see the fourth stale thing now** *(2026-08-23,
      `scripts/check-dist-fresh.mjs`)*. `frontend/dist` is the only one of the four with **no
      keeper** — a stale backend 404s, a stale agent 502s, an unbuilt `mcp-server/dist` behaves
      like old code, but a stale `dist` serves a complete, working, correct-looking dashboard from
      another day while `:7373` stays current. It cost an hour the same day, in the worst possible
      form: preference sync shipped, passed 1,740 tests, was verified with `curl` against the
      backend, and was absent from the Tailscale URL because the proxy was serving a bundle from
      four days earlier. Every signal said the code was right. It was; nothing was serving it.
      The check compares `dist/assets` against `frontend/src/**` plus the four compiled-in inputs,
      **omits itself when the proxy is down** (nothing serves `dist` then, so its age is a fact
      about nothing) and reports `UNKNOWN` when Docker cannot be asked — neither rendered as a
      pass. Wired in as `/doctor` check 7, whose prose was **itself stale**: it still required
      `build:remote` and grepped the minified bundle for a `same-origin` *call*, both superseded by
      the 2026-08-17 fold. Corrected in the same change, along with the matching rows in `SKILL.md`
      and troubleshooting #53.
      **Deliberately not fixed by `cronsole up` rebuilding `dist`** — a start command that silently
      replaces what is being served is a worse property than a bundle you occasionally rebuild, and
      a diagnostic reports rather than repairs.

### Shipped 2026-08-21

- [x] **Per-job secrets — the unfinished half of the native job types** *(2026-08-21,
      [ADR 0003](adr/0003-per-job-secrets.md))*. A native job stores a **reference**,
      `${secret.NAME}`, and the value lives AES-256-GCM encrypted in its own `TaskSecret` row —
      a relation and not a `Task` column, so no default read can carry it. Legal in a url ·
      header value · body · arg · env value; refused by name in an executable, an interpreter or
      a check assertion. `executeJob` is the one place that substitutes *and* the one place that
      redacts the value back out of the log. Write-only by construction (no route returns a
      value); per-secret routes, so a job edit cannot destroy one; cascades away with the task,
      and is absent from the export and the archive. A referenced-but-unset secret is a run-time
      refusal (`ran: false`) reported as `missingSecrets` on every create, import and restore.
      New MCP tool `list_task_secrets` (names only) — and **no tool writes a value**, deliberately.
      **`NOTIFY` and `SQL` are unblocked**; neither is scheduled by this, and ADR 0002 asks that
      they be re-evaluated together.
      Left out, and tracked below: `EXEC`/`SCRIPT` `env` still has no editor in the browser.

### The 2026-08-15 requests

- [x] **Cronsole-native job types `SCRIPT` + `CHECK`** — native went from two types to four, with
      six templates (three core), MCP tools (`create_native_script_task` /
      `create_native_check_task`, old EXEC tool renamed `create_native_program_task`), per-source
      descriptions, help topics and the Sources Guide *(2026-08-15,
      [ADR 0002](adr/0002-native-job-types.md))*. `NOTIFY` and `SQL` remain deferred behind
      per-job secrets — **which shipped 2026-08-21, so both are now unblocked and neither is
      scheduled**; `SEQUENCE` is last and only if per-step verdicts are the goal.
- [x] **Both new job types driven end-to-end on a live stack** — including the negative cases and a
      check of `childEnv()` on a real child process *(2026-08-15)*.
- [x] **`runTask` returns `ran` alongside `success`** — a job that ran and failed is a `200` with
      `success: false`; only "could not start" is a `502`. `ran` is stamped once in `executeJob`
      *(2026-08-15,
      [#59](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#59))*.
- [x] **Collections — a named set of tasks you picked by hand** (`TaskCollection` +
      `TaskCollectionMember`, rail rows, manager, ordering) *(2026-08-16)*. Follow-up the same day:
      the bookmark button was portalled to `document.body` so it reaches all five task surfaces, not
      only the detail modal.
- [x] **The redesigned dashboard verified on a phone** — ten mobile Playwright tests at a viewport
      Playwright sets directly *(2026-08-16)*. It found the E2E suite itself was 18-of-18 broken and
      repaired it; wiring that suite into CI is the open P1 item.
- [x] **The four job-type buttons sized against their sibling below `md`** — `py-2` → `py-3`, with
      the test asserting ≥40px against the platform picker rather than an abstract guideline
      *(2026-08-16)*.
- [x] **The gallery renders a script body as code and a check as its assertion**, instead of escaped
      JSON — with the deliberate rule that a *partial* reading is worse than raw JSON, so an
      unrecognized or malformed shape declines the whole reading *(2026-08-17)*.
- [x] **A passing check now states the assertions it made** — the observed value, not "matched", so
      the passing and failing logs differ by outcome rather than by wording *(2026-08-17)*.

### Correctness, honesty and infrastructure

- [x] **`shiftCron`'s refusal states its reason** — declining to answer and answering "no problem
      here" are no longer the same code path *(2026-08-15,
      [#60](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#60))*.
- [x] **Every agent verb reported a timeout 15 seconds after succeeding** — one `agentRequest`
      helper now owns the deadline for all ten verbs *(2026-08-16,
      [#62](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#62))*.
- [x] **Platform health is derived when asked, not read back from a cache** — `buildPlatformMatrix`
      calls `connector.getHealth`, so the matrix, the dashboard and diagnostics cannot disagree
      *(2026-08-17,
      [#66](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#66))*.
- [x] **Remote access stopped depending on which build command you typed** — `FALLBACK_API_ORIGIN`
      folds on `import.meta.env.DEV`, so every build defaults to same-origin *(2026-08-17,
      [#63](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#63))*.
- [x] **The native-executor tests are no longer flaky under parallel load** — both files that spawn
      real processes set a 30s file-level timeout *(2026-08-17)*. This closes the intermittent
      `NativeTaskExecutor` failure logged 2026-08-12.
- [x] **Doc links are checked by CI** — `scripts/check-doc-links.mjs` resolves every relative
      markdown link (1,307 across 147 files) to a real file *and* heading, plus repo-doc paths
      written as string literals in tracked source *(2026-08-17)*.
- [x] **A task detail is a round trip, not a one-way door** — opening a task carries the dashboard's
      query and closing returns to the screen it was opened from, so a collection or folder survives
      an edit or an export instead of dropping you on *All sources*; `utils/taskRoute.ts` owns both
      halves *(2026-08-18)*.
- [x] **Doc sweep behind the diagnostics ship** — four false README claims corrected; Connect Pack
      to v1.8, then v1.11 with the tool inventory regenerated *(2026-08-17)*.

### Features

- [x] **The sidebar reorders, one gesture per band** — drag a row inside Collections, Pinned or
      Sources and it takes the place of the row it lands on; **Alt+↑ / Alt+↓** is the same move from
      the keyboard, because the rail is navigation and an order you can only set with a pointer is
      one a keyboard user does not have. Native HTML5 drag-and-drop, no dependency. A row cannot
      cross bands — three bands, three kinds of record. **Three stores, deliberately**: `railPins`
      keeps a pin's order, a new `sourceOrder` preference keeps a platform's, and a collection's
      stays in the `position` column it has had since collections shipped, so nothing here becomes a
      second definition of an order the server already serves. Sources stay alphabetical until
      dragged, and an unmoved (or newly shipped) platform keeps its alphabetical place at the bottom
      rather than reshuffling an arranged rail *(2026-08-27)*.
- [x] **Collections and Pinned are two bands of their own** — the rail is four sections now
      (scopes · collections · pinned · sources) rather than one list with a rule computed under
      whichever row happened to be last. **Sources became a section like them**: its heading and
      help `?` moved down from the top of the rail, where the word named only the bottom quarter of
      what sat beneath it, leaving the panel's collapse button (now *Collapse sidebar*) alone up
      there. One `BandHeader` serves all three, since Sources' expandable rows keep it off `Band`
      itself. Each section folds independently and keeps its count while closed; *Manage collections* moved from the foot of the whole rail into the foot of the band
      it creates into. **Pinning** lifts a folder or job type out of the tree via a `+` on its row.
      A pin is deliberately **not** a collection — membership there is declared, a folder's is
      derived — so it is a `RailPin` preference in its own section that keeps tracking the folder,
      reads that node's own count rather than a second tally, stores no foreign key, and survives
      its target at `0`. One `Band` component renders both, so "these are the same kind of place"
      cannot drift into a lie *(2026-08-19, [DESIGN_NOTES](DESIGN_NOTES.md))*.
- [x] **Collections: whole folders, links, rename on the chip** — a folder row's bookmark adds
      every task it counts (`railNodeTasks`, the same split the tree counts by) as a one-time
      snapshot, so membership stays declared and pinning stays the derived alternative. Chips copy
      `/?collection=<id>` (id, so a rename keeps links) and open the manager in rename mode
      *(2026-11-12)*.
- [x] **The sidebar redesign** — chosen from three mockups (A command list · B overview + tabs ·
      C dock + panel; B won, then trimmed): **a scope slider (All sources · Favorites) and a list
      slider (Collections · Pinned**, `utils/railTabs.ts`, `Settings.railTab` replacing the three fold
      flags; both lists as two-per-row tiles), **Sources on their own below**, never in a slider;
      everything ~25% shorter. B's overview card was dropped — the
      dashboard heading already counts the tasks. Folders stay rows inside source cards; "a fold may not swallow a hit"
      became `shownRailTab`. Kept: filter, reorder + keyboard twin, caps, collapse-to-icons
      *(2026-11-13)*. *The two sliders were replaced the same day — see **Scopes as one list**
      below; `railTabs.ts`, `Settings.railTab` and `shownRailTab` are gone.*
- [x] **Last ran filter** — `TaskFilters.ran` (1h/8h/24h/7d, `?ran=`), over `lastRunOf`: the newer
      of the platform's `metadata.lastRunTime` and Cronsole's own `lastRunAt`; sorts newest run
      first while set. Task cards' *Last run* reads the same helper *(2026-11-13)*.
- [x] **Dashboard multi-select** — `SelectionBar` over the Mass Actions runner (`utils/bulkRun.ts`),
      bulk favorite / system-task routes, collection add; reverses the 2026-08-12 removal under its
      own rules (acts only on shown tasks, names the selection, typed count past 25) *(2026-11-13)*.
- [x] **Move any task to system tasks** — a per-user `TaskHidden` join (TaskFavorite's shape) and
      a third argument to `TaskService.isSystemTask`, passed by every surface that applies the
      system lens (task list, task health, idle report, calendar occurrences). Modal button; an
      OS-owned task is refused. Also: the list sorts by next run *(2026-11-13)*.
- [x] **Scopes as one list; Collections and Pinned in the main area; new task cards** — the two
      sliders were replaced the same day by one **Scopes** list (*All tasks · Favorites ·
      Collections · Pinned*); `railTabs.ts` and `Settings.railTab` deleted. Collections and Pinned
      open galleries in the main area (`ScopeGallery.tsx`, `?lens=collections|pinned`, outside
      `FILTER_PARAM_KEYS`). Task cards
      became breadcrumb · name · schedule · next run + status · footer (clone, power, labelled Run)
      *(2026-11-13)*.
- [x] **Pinned chips copy a link; the sidebar resizes** — a pin's link names the folder
      (`railNodeLink`, through `filtersToParams`), never the pin, and a pin gets no rename because it
      shows the real folder's name. The rail's right edge drags (208–560px, `max-w-[50vw]`), with a
      keyboard twin; the width is per browser (`cronsole.railWidth`) because it is a fact about the
      screen, not an account preference *(2026-11-13)*.
- [x] **The create form fills itself in** — starter templates for the selected platform as chips
      (opening the existing Apply modal, platform preselected), a name derived from the command,
      URL or check target until one is typed (`utils/suggestTaskName.ts`), and the category field
      suggesting the platform's existing categories (`<datalist>`). Frontend only *(2026-11-17)*.
- [x] **A schedule can be picked, not only typed** — one `ScheduleBuilder` on all four cron
      surfaces (Edit task, New task, Apply template, Schedule tester): five shapes, a clock
      control and weekday toggles, with the cron it compiles to on screen and the Cron tab beside
      it. It compiles to the same 5-field-UTC contract and stops there — nothing downstream can
      tell a built expression from a typed one. Emits only on interaction (the round trip is not
      byte-identical), goes unavailable rather than approximate, and leaves the Windows-fidelity
      verdict to `/tasks/preview`. `describeCron` learned the monthly reading with it
      *(2026-08-18)*.
- [x] **Import means a file; Sync means a source** — the header buttons split on where a task comes
      from rather than on mechanism. Import takes a `.json` (rebuilt here), an `.xml` or a `.zip`
      (staged and opened in Tools › Restore with the plan already running); Sync is a split button
      whose primary click refreshes what is tracked and whose menu opens the folder picker. The two
      requests stay two — `{categories}` clears untrack exclusions, `scope: 'tracked'` must not
      — and the "N tasks aren't imported" toast now carries the control that adds them
      *(2026-08-18)*. Supersedes the 2026-08-17 chooser.
- [x] **The Tools tab collapsed to a menu** — each card shows icon, name and description with a
      **Show** strip at the bottom; open/closed persists (`Settings.openTools`) and a closed card's
      body has never mounted, so the tab no longer fires eight queries on arrival *(2026-08-18)*.
- [x] **System diagnostics — a read-only report on Cronsole itself.** `GET /api/tools/diagnostics`
      + `services/diagnostics.ts`, the `DiagnosticsModal` from two entry points, and the
      `get_diagnostics` MCP tool. Eight checks, each carrying the evidence behind its verdict
      *(2026-08-17)*. Read-only deliberately — repair verbs are the separate P3 item.
- [x] **Per-task export gained a portable `template` format** — `?format=template`, built by the
      same `buildTemplateFromTask` as save-as-template but writing nothing *(2026-08-17)*. Amended
      the same day: the `CLAUDE_CODE` half did not work at ship time, because a routine's command is
      its **prompt**; fixed with an `ai-prompt` branch.
- [x] **Task import and deleted-task restore — the export format finally has a reader.**
      `POST /api/tasks/import`, `POST /api/tools/task-archives/:id/restore`, a Tools card, a New
      Task link, and three MCP tools (`import_task`, `list_task_archives`, `restore_task_archive`)
      *(2026-08-17,
      [#65](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#65))*.
      With it: the UI's `DELETE /api/tasks/:id` archives native tasks too, and `createNativeTask`
      became the one definition of writing a native row.
- [x] **The Dashboard's Import button became a chooser** — adopting tasks that already exist vs.
      creating one from a file, named by consequence, with discovery gated on the choice
      *(2026-08-17)*.
- [x] **Dashboard IA redesign, pass 1 — the shell**: section links to a top toolbar, the left column
      to a two-level source rail, category out of the Filters popover, per-platform health as a dot
      on the rail row *(2026-08-15)*. Pass 2 is open.

---

<a id="completed--resolved-decisions"></a>

## ⚖️ Phase 8: Resolved decisions

- [x] **What shape is the "API / Web Services" source?** — **(b) a subtype split inside
      Cronsole-native** *(opened and resolved 2026-08-12)*. (a) a new `PlatformType` was rejected as
      indistinguishable from native at the point of creation; (c) the umbrella grouping stays open
      as a presentation question (Part I).
- [x] Cloud hosting choice — **moot; Cronsole launches local-first** *(2026-07-13)*
- [x] License model — **Apache-2.0** *(2026-07-13)*
- [x] Template distribution — **curated core locally + gallery with selective import** *(2026-07-13)*
- [x] Default theme — **dark** *(2026-07-28)*
- [x] Does untrack need an exclusion memory — **yes, subtractive-only `TaskExclusion`** *(2026-07-28)*
- [x] Keep the "TaskHub" name or rebrand — **rebrand to `Cronsole`** *(2026-07-31)*
- [x] Rename the Platforms tab, or grow it — **grow it** into a per-platform capability/status
      matrix *(opened 2026-07-28, decided 2026-08-12)*

---

<a id="completed--go-public"></a>

## 🚦 Public release (done 2026-09-13)

> **Gate closed 2026-09-13**, when the repo went public. Four gates here shipped in part and
> name what was left (a GIF, generated release notes, structured logs, richer front-door copy);
> that remainder is open under [Post-launch](#post-launch), which is where to tick it. The
> multi-user account item that also sat here was the same line as Post-launch's and lives there.

- [x] License decision — **Apache-2.0** *(2026-07-13)*
- [x] Package manifests say Apache-2.0, not the `npm init` ISC default *(2026-07-31)*
- [x] `check_db` pokes replaced by `npm run db:check` *(2026-07-31)*
- [x] Close the unauthenticated `POST /auth/register` primitive — **deleted**, 404 pinned *(2026-07-31)*
- [x] Align REST CORS with `ALLOWED_ORIGINS` + a refusal that explains itself *(2026-07-31)*
- [x] **Rename TaskHub → Cronsole** — all four stages *(2026-07-31)*: in-repo brand, this machine,
      the public surface (repos + registry URL + front door), and the local checkout folder.
      Deliberately **not** renamed: `PlatformType.TASKHUB_NATIVE` (a stored Postgres enum) and the
      historical CHANGELOG/ROADMAP entries.
- [x] Account/login system — single-user local login *(2026-07-16)*

### The checklist, as it was closed

**Cronsole went public on 2026-09-13.** Everything below is the checklist that guarded that flip,
moved here verbatim on the day it was passed rather than summarised — the *reasons* are the
valuable part, and several of them (why there is no installer, why error tracking is cancelled, why
a backup without `ENCRYPTION_KEY` is half a backup) are arguments someone will want to reopen.

Two things were true at the flip and are worth stating once, here, where the record lives:

- **The pre-flight found nothing new.** All 767 tracked files were scanned with the repo's own
  `secret-patterns.mjs`; the seven matches were dummy fixtures (`ghp_abcdefghijklmnopqrst`,
  `sk-ant-oat01-not-a-real-…`) and one line of prose naming a PEM header. That is the same
  conclusion the 2026-09-09 audit reached, re-derived independently.
- **Branch protection and the Actions policy survived the visibility change**, verified after the
  fact rather than assumed — 6 required checks, no force-push, no deletion, and actions restricted
  to GitHub-owned. A visibility flip is exactly the kind of event that silently drops settings.

The one accepted residual is unchanged: the pre-squash history is still reachable through 231
`refs/pull/*/head` refs, which is acceptable **only** because both credentials it contained are
revoked — always the step that actually mattered
([#89](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#89)).


Everything required before the repo flips public and Cronsole is promoted beyond personal use.
**Cronsole launches local-first** — each user runs the whole stack on their own machine, so these
cover the repo and product going public, not standing up a multi-tenant cloud service.

### Repo goes public

- [x] **Secret & history audit** — **closed 2026-09-09.** The 2026-07-13 pass called history clean;
      a full scan of all 9,269 objects with the repo's own `scripts/secret-patterns.mjs` found **two
      real credentials** it had missed, both now dead:
      a Google API key inside an abandoned AI-Studio zip committed at the initial commit (deleted in
      its GCP project — Firebase-scoped, no Gemini API, application restrictions **None**), and a dev
      JWT hardcoded in `Dashboard.tsx` with a **2036** expiry (answers `403` against the live backend,
      whose `JWT_SECRET` is not the compose dev default it was signed with). Everything else that
      matched was a test fixture or prose naming a header line.
      Personal machine paths were scrubbed from all nine tracked files that held them, and the repo was
      **squashed to a single public root** (633 commits → 1; full history preserved locally at
      `cronsole-pre-squash-2026-09-09.bundle`, verified complete).
      **The squash does not remove the old history from GitHub** and nothing says so: 231
      `refs/pull/*/head` refs still serve it, and every check you would run — commit count, branch
      list, `git log` — reports success
      ([#89](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#89)).
      That is acceptable **only because both credentials are revoked**, which was always the step that
      mattered. Dropping those refs would mean deleting and recreating the repo; not worth 231 PRs.
- [x] **Repo hygiene for outsiders** — done *(2026-07-13)*. Branch protection on `main` **verified
      live 2026-09-10**: no force-push, no deletion, zero required reviews (the zero is deliberate —
      requiring approvals would break `pr-sweep`'s auto-merge of routine PRs), `enforce_admins`
      false to keep an escape hatch. Nothing left here.
- [x] **Community scaffolding** — `SECURITY.md`, `CODE_OF_CONDUCT.md`, issue/PR templates and the
      CI badge shipped *(2026-07-13)*. **Discussions verified enabled 2026-09-10** — the checklist
      had carried it as an open "do it at publish" item after it was already on.
- [x] **Dependency alerts** — **closed 2026-09-10.** Enabling Dependabot during the org hardening
      pass surfaced **47 open alerts (20 high, 26 moderate, 1 low)** across all four npm workspaces,
      which nothing had reported before because nothing was watching. Cleared **44 of 47**:
      `frontend`, `mcp-server` and `agent/test-server` are clean, `backend` holds 3.
      The three that remain are one upstream issue with **no forward fix** — `deepmerge-ts <8.0.0`
      ([GHSA-ggr8-5vv4-36mx](https://github.com/advisories/GHSA-ggr8-5vv4-36mx)) reached only
      through `@prisma/config`, which still pins `deepmerge-ts 7.1.5` at `@latest`. npm's proposed
      remediation is `prisma@6.12.0`, a **downgrade** from the installed 6.19.3, so taking it would
      trade a dev-only advisory for real CLI and schema risk. `prisma` is a **devDependency**; the
      runtime `@prisma/client` is not in the chain, so nothing here ships in the running backend.
      Revisit when `@prisma/config` picks up `deepmerge-ts 8`.
      **Cleared 2026-10-23:** the Prisma 7 upgrade (#354) dropped the `deepmerge-ts` chain, and the
      later `follow-redirects` (#353) and `zod` (#355) alerts in `mcp-server` were fixed the same
      day. No Dependabot alert is open.
- [x] **Final README/docs pass for a stranger audience** — the CLAUDE.md cloud-hosting row is fixed
      *(2026-07-31)*, four false README claims were corrected *(2026-08-17)*, and the **quick start
      now actually starts the stack** *(2026-09-09)*: it said `docker compose up --build` brought up
      backend and frontend, which sit behind `profiles: ["docker"]`, so a plain `up` started db and
      redis only and step 4 sent the reader to an empty `:7373`. Screenshots are in and tracked.
      An **honest feature-status table** landed 2026-09-09: OS support (the Windows-only agent is
      the biggest thing a stranger needs to know), and a *what isn't there yet* table naming the
      missing installer, the single-user model, the absent hosted version and the pre-1.0 release
      posture. It deliberately **does not** restate per-source capability — the *What it connects to*
      table already does that, from the same declaration the Platforms tab renders. The stale
      `72 templates / 8 packs` claim was corrected to `90+ / 9` in the same pass (real count: 93).
      **The quick start was verified from a clean clone on 2026-09-11** — a real `git clone` into a
      throwaway directory, `docker compose --profile docker up --build`, then the owner-account
      creation, every authenticated read, a task create and a run. **It did not work**, and had never
      worked: nothing applied the migrations, so the backend exited on `The table public.User does
      not exist`
      ([#90](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#90)).
      The *manual* path spelled the migrate step out and so worked; the Docker path — the one marked
      **fastest** — never created a table. Fixed with `predev`/`prestart` hooks and re-verified end to
      end. **That is the whole argument for this item**: 1,192 green backend tests could not see it,
      because every one of them ran against a database somebody had already migrated by hand. A
      suite cannot catch a setup step, and the docs pass is the only thing that looks.

      **The stale-claims sweep ran 2026-09-11, and it was worth running.** The
      missing-`--profile docker` claim the README was corrected for on 2026-09-09 was still live in
      **five** other places, including both install guides and — worst — the **public gallery page's
      copy-paste quick start**, which is the first command a stranger runs and which would have left
      them at an empty `:7373` exactly as [#90](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#90)
      describes. Also fixed: `CONTRIBUTING.md`, the CLI reference's claim that a bare `up` brings up
      backend and frontend, and an integration-test row asserting the same.

      **Stale counts were removed rather than corrected** — 66 templates (really 97), 8 packs
      (really 9), 40 templates in two more places, 36 MCP tools (really 38). Writing today's number
      recreates the same debt next week, and the repo had already reached that conclusion twice
      (`functional-testing/README.md`, `skills/cronsole/references/workflows.md` both say so), so
      these now point at `registry/index.json` and `grep -c 'server.registerTool'` the way
      `CLAUDE.md` instructs. Two stale lines in `DESIGN_NOTES.md` were corrected too.

      **Left:** a GIF.

- [x] **Flip the six "this repo is private" claims** *(noted 2026-08-24, done 2026-09-09)*. Each
      was true at the time and became false the moment the repo flipped, and **none of them would
      have failed a test or a build** — they are prose. Flipped in `README.md`, `CONTRIBUTING.md`,
      `CLAUDE.md`, `docs/DESIGN_NOTES.md`, `docs/resources/repos/README.md` and
      `frontend/src/data/docs.ts`.

      `docs/CHANGELOG.md` was **deliberately left alone**: its private-repo mentions are dated
      historical entries, and that file's own header says rewriting them to match today is the one
      thing a changelog must never do. The same goes for the 2026-07-13 audit note recording *why*
      the squash-to-a-fresh-public-root decision was made.

      Two were more than wording. `docs.ts` explained why a `?` button might not resolve for a
      reader — once public that caveat was not merely stale but **backwards**, since the deep-links
      point at the repo on GitHub and now resolve for everyone; it was rewritten to say a rendered
      docs site is still pending and GitHub's Markdown view is the interim. And `SECURITY.md`'s
      *"do not expose Cronsole directly to the public internet"* was re-read and **kept**: it is a
      statement about the product's single-user posture, not about the repo's visibility, and it is
      still true.

### Application goes public

- [x] **Versioning & releases** — **the scheme landed 2026-09-11**
      ([`docs/contributing/Versioning.md`](contributing/Versioning.md)). Four components, three
      release trains, prefixed tags (`app/v…`, `agent/v…`, `mcp/v…`); the registry is **not** on a
      release train, which is the whole point of decoupling it. Everything is `0.9.0` — pre-1.0, and
      the manifests said `1.0.0`/`0.0.0` while zero tags existed, so nothing was advertised and
      nothing goes backwards.

      The decision that matters is **the agent's wire protocol versions separately from the agent**,
      because it is the one contract with software we do not control: a user's agent from June talks
      to today's backend. `PROTOCOL_VERSION` is now stamped at both ends and reported in
      `agent:hello`.

      It was **reported, not enforced** until 2026-11-11, deliberately — there was exactly one
      protocol version in existence, so a mismatch could not occur and refusal machinery would
      have guarded nothing. Protocol 2 arrived that day and the refusal was built with it: the
      backend reads the version from the handshake and will not sign for an agent on another.

      **Two already-logged items closed with it**, both waiting on the same missing fact — the agent
      hardcoded `agentVersion = "1.0.0"`, so it was identical on a build from today and one from
      June. `AgentManager` captured it and diagnostics *deliberately refused to render it* (the
      comment said "render it the day the agent stamps a real build id"); it now stamps one, read
      from the assembly so there is no second string to drift.

      **The first tags were cut 2026-09-11** — `app/v0.9.0`, `agent/v0.9.0`, `mcp/v0.9.0`, all on
      `main` at `7a60562`, with GitHub releases carrying **zero assets** each, per the source-only
      rule. The repo had no tag before this and `docs/CHANGELOG.md` had no version heading, so
      `[Unreleased]` became `[0.9.0]` with a fresh empty one above it. The checklist ran first:
      backend 1192 + 267 integration, frontend 1166 + lint, agent 164, mcp-server 211 — ~2,800
      tests — plus all five hygiene scripts and the registry drift check.

      **`0.10.0` was cut 2026-11-11** on all three trains (`app/`, `agent/`, `mcp/`), zero assets.
      The changelog's `[Unreleased]` became `[0.10.0]`. Wire protocol unchanged at 1. Suites: backend 1389 + 293 integration, frontend 1249, agent 181, mcp-server 229.

      **`0.11.0` was cut 2026-11-11** on all three trains, zero assets. Wire protocol 2: breaking
      for app and agent together, and the backend refuses an agent on another version. Suites: backend 1394 + 293 integration, frontend 1252, agent 184, mcp-server 231.

      **Left:** release notes generated from real commits rather than written by hand. That is the
      whole of this item now.
- [x] **Operations — for the machine the user runs it on** *(narrowed 2026-09-11)*. The original item
      named error tracking, uptime monitoring, a status page, staging and a deploy pipeline. Those
      describe a **hosted service**, and Cronsole does not have one: there is nothing to monitor,
      nothing to deploy, and no incident anybody but the user can see. Rewritten against the product
      this actually is, the item is much smaller — and one part of it is cancelled outright.

      **Error tracking is cancelled, not deferred.** Posting a local-first tool's stack traces to a
      third party contradicts the one thing it claims. A default install today initiates **zero
      outbound calls of its own** — verified, not assumed: there is no telemetry or analytics SDK
      anywhere in the four workspaces, and `TEMPLATE_REGISTRY_URL` is commented out in
      `backend/.env.example`, so the catalog a fresh install reads is the compiled-in snapshot and
      not a fetch. That property is worth more than aggregate crash data, and this is the same shape
      as the certificate decision: reopening it means re-answering *what leaves the machine*, in
      public, having already said it leaves nothing.

      **Uptime monitoring, status page, staging, deploy pipeline: dissolved.** The real question
      underneath them — *is my install healthy* — is already answered by `/doctor` and the
      diagnostics screen, which report on the machine the user is standing at. A status page would
      describe the availability of a service nobody connects to.

      **Postgres backups with a tested restore — done 2026-09-11**
      ([`Backup_Restore_Guide.md`](https://cronsole.ai-automation-tools.dev/docs/backup-restore.html)). It ships as a
      documented routine rather than infrastructure, because the volume is the user's, and it can be
      scheduled as a Cronsole native `SCRIPT` job — with the caveat stated, since a native job runs
      where the *backend* runs and on the Dockerized stack that is a container with no Docker socket.
      The guide opens with the scope, because it cuts both ways: the volume holds Cronsole's *view*
      and **not the tasks themselves**, so losing it loses the dashboard rather than the jobs — with
      the pre-delete archive called out as the exception, being the only copy of a task that is gone.

      **The restore was run, not described.** Against the live stack: PostgreSQL 16.14, 404 tasks and
      143 execution logs across 17 tables, a 130 KB dump, `pg_restore` exit 0, all 17 tables matching
      on real counts, scratch database dropped and the live stack verified intact.

      **It found two things worth publishing.** First, **a backup without `ENCRYPTION_KEY` is half a
      backup** — stored credentials are AES-256-GCM ciphertext, so a restore onto a machine with a
      different key *succeeds*, every count matches, and every platform connection is permanently
      unreadable; the key therefore belongs in the backup plan and **not** beside the dump, since it
      is the only thing making that ciphertext safe to keep. Second, **the obvious way to verify a
      restore is wrong in both directions**: `pg_stat_user_tables.n_live_tup` is an estimate, and run
      that way this very test reported a false mismatch (0 users and 18 logs against the restored
      copy's 1 and 143) on a restore that was perfect. A check that can be wrong in both directions
      is not one, so the guide generates real `count(*)` queries.

      **Left:**
      - **Structured logs**, narrowed to their real audience: the user debugging their own install,
        and pasting the result into an issue.
      - **Broader API rate limiting**, small — the only caller is the user and their MCP session, so
        the case is defence-in-depth *behind* Cloudflare Access on the opt-in remote path, not
        protection from a crowd that cannot reach the port. *(Auth rate limiting shipped 2026-07-16.)*
- [x] **Agent distribution & trust** — **signing and installers dropped 2026-09-11; the trust page
      is what survives, and it matters more now.**

      **Cronsole ships as source.** Clone the repo, or run the Docker stack; the agent is built on
      the machine that runs it. The signed MSI, the code-signing certificate, the update channel and
      the whole-stack `.exe` are **cancelled, not deferred** — see *Distribution* under
      [Open decisions](#open-decisions) for the argument.

      Why this actually removes the problem rather than postponing it: **SmartScreen keys off
      Mark-of-the-Web**, the tag Windows attaches to *downloaded* files. A binary the user compiled
      locally carries none, so the wall that made the certificate a hard prerequisite never appears.
      Authenticode was never protecting the user from Cronsole — it was protecting them from a
      binary they could not inspect, and the answer to that is now *inspect it*.

      **The rule that replaces it: no prebuilt binary in a GitHub Release, ever.** The moment an
      `.exe` or `.msi` is attached to a release, it is downloaded, it carries MOTW, and the
      certificate is a hard prerequisite again. This is the one way the decision gets quietly undone,
      and nothing enforces it.

      **The trust page shipped 2026-09-11** — [`docs/TRUST.md`](TRUST.md). It was the smallest line
      of the old item and became the whole of it, because "read the source" is only a real answer if
      something tells you what to read. It names the elevation **and why it is genuinely required**
      (#74's 86 invisible tasks), lists the agent's capabilities as the **complete** verb list rather
      than a summary — the point being that a reader can check the interface and know there is no
      sixteenth verb — and states the uncomfortable half out loud: a task Cronsole registers runs a
      program, so the honest description of its power is *anything you can schedule by hand, Cronsole
      can schedule for you*. Then what is enforced against that (no file-write verb, never binds a
      port, `\Microsoft\` refused twice, signed commands with a replay guard, no self-update), the
      full inventory of what runs after an install, and the removal sequence.

      **The removal section is the part that earns the page.** `docker compose down -v` removes
      Cronsole's database and **not the tasks Cronsole created** — they are ordinary Windows tasks
      and keep running. That is correct behavior, it is the product's own premise turned to face its
      uninstall, and nobody would guess it. The sequence also notes the `\Cronsole-Stack\` sweep
      needs elevation (those tasks carry an administrator ACE), and deliberately does **not**
      automate deleting the user's own scheduled jobs.

      This item is now **closed**.
- [x] **Legal minimum** *(narrowed and closed 2026-09-11)*. Most of this item described obligations that attach
      to **operating a service**, and Cronsole operates none. What is actually owed to a stranger is
      smaller, and part of it already shipped.

      **`LICENSE` is in the repo** — the actual legal relationship, and the only one that exists.

      **Terms of service: dissolved.** A ToS governs a service you run — access, acceptable use,
      suspension, termination. There is no server, no account held by anyone else, and nothing to
      terminate. The LICENSE already covers use and reuse; a ToS layered on top would set terms for a
      relationship that does not exist.

      **Account deletion and data export: reframed as *uninstall*, and folded into the trust page
      above.** No account exists anywhere but the user's own Postgres, so "delete my account" is
      really "remove Cronsole" — and that has an edge worth stating plainly, because nothing else
      will say it: **`docker compose down -v` removes Cronsole's database, not the tasks Cronsole
      created.** The `\Cronsole` tasks and the `\Cronsole-Stack\` launcher tasks survive it, by
      design — Cronsole never owned them, which is the product's whole premise pointed back at its
      own uninstall. Per-task export already exists in both formats (`native` and `template`).

      **Cookie handling: nothing to handle.** The one public page sets **no cookies** and loads no
      third-party analytics — verified: a single `localStorage` key for the theme toggle, and
      outbound links to GitHub.

      **Third-party notices: dissolved under source-only distribution** *(added 2026-09-11, found by
      sweeping the `release-engineering` skill against reality)*. A NOTICE file exists because you
      **redistribute** someone else's code inside your artifact. Cronsole ships no artifact —
      dependencies are fetched from npm and NuGet by the user's own tooling, from manifests they can
      read. `LICENSE` is Apache-2.0 and in place. **This returns the day a binary ships**, alongside
      the certificate and for the same underlying reason.

      **The privacy page shipped 2026-09-11** — [`docs/PRIVACY.md`](PRIVACY.md), written in the same
      sitting as the trust page because they are the same act. It opens by saying why it is *not* a
      policy (a policy documents a service that collects your data; there is no service), then states
      the claim that matters — **a default install initiates no outbound connection of its own** —
      and backs it with three checkable facts: no telemetry SDK in any of the four workspaces,
      `TEMPLATE_REGISTRY_URL` commented out so the catalog is compiled in, and a dashboard that loads
      no CDN, font or remote script. Then the per-source table of who gets contacted **when you
      connect them**, naming Gemini as the one platform that ends up holding a credential of yours
      and Claude as the one read at call time and never stored. It ends with the commands to verify
      each claim, because the whole value of shipping as source is that a reader can settle this
      rather than believe it.

      This item is now **closed**.
- [x] **Launch surface** — one public page shipped *(2026-07-28, consolidated from two)*.

      **Install links are live and correct as of 2026-09-11.** The repo is public, so the page's
      *Get Cronsole* panel links it directly and the copy-paste quick start is a real `git clone`.
      There are no *download* links and there never will be — a released binary is the one thing
      that reinstates the code-signing certificate, so the install link **is** the clone.

      That quick start was **wrong until the sweep found it**: it read `docker compose up -d`, which
      starts Postgres and Redis only. The front door was handing every visitor the exact failure of
      [#90](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#90).
      It now matches the README verbatim and carries a comment saying it must.

      **Left:** richer marketing content, and a GIF.

---

## After public release

Nothing below blocks go-live.

<a id="part-i--open-work"></a>


### ▶ Next up

The short list. Everything here is small, known, and was found by hand rather than reported —
which is why it sits first, not because it outranks the larger work below.

<a id="audit-2026-11-11"></a>

#### Audit follow-ups, added 2026-11-11

What the 2026-11-11 repo audit left open after releases 0.10.0 and 0.11.0. Highest priority
first. The code in brackets is the audit's own reference. Three audit items already had a line
further down and were not repeated: registry index signing (S16), a multi-account data model
(S18), the two browser specs CI does not run (`layout`, `mock-agent`), and splitting the four
components over 1,000 lines.

**High**

- [x] **Keep the app mounted when the session expires** [F5]. Login replaces the whole tree, so an
      open form loses what was typed. Draw login over the mounted app and resume after sign-in. — done 2026-11-13: `AuthGate` keeps the app mounted and
      portals the login over it (`#root` goes `inert`); a different account signing in reloads the page.
- [x] **Docs site** — the user guides live at `https://cronsole.ai-automation-tools.dev/docs/` (#523, live 2026-12-08: every page answers 200).
- [x] **Docs site: the troubleshooting guide** (Mike, 2026-12-08) — done 2026-12-11: `registry-site/docs/troubleshooting.html`, one page, every entry an `h2` (or `h3` for `20a`-style) whose `id` is its number (`#23`, `#20a`), an outline entry each, linked from every page's sidebar and the docs index. The repo copy is deleted; the pages, `help.ts`, `diagnostics.ts`, code comments and every doc now link the page.
- [ ] **Replace the fixed owner id `cli_user_placeholder`** [S1, C8]. Give a new install a generated
      id and neutral placeholder name and email; migrate an existing install's rows in one step.
- [x] **Docker images that run the built app as a non-root user** [C5, S17]. `npm ci`, `USER node`,
      `npm start`, source not mounted read-write. The dev image stays for contributors. — done 2027-01-01:
      both Dockerfiles build the app and run it as `node`; `docker-compose.dev.yml` keeps the live-reload
      containers; generated secrets go to the `backend_data` volume and `backend/.env` is still read.
- [ ] **Install the agent and its launcher outside the clone** [A3]. A program running as the owner
      can still edit what the elevated tasks run. `Protect-RepoFolder.ps1` does not cover that.

**Medium**

- [x] **Run-history retention.** `ExecutionLog` rows go only with their task, so a per-minute job
      grows the table without bound. A setting for how long to keep them, and a daily prune. — done 2026-11-20:
      `services/RunRetention.ts` prunes at boot and daily, window from `EXECUTION_LOG_RETENTION_DAYS` (default 90, `0` = keep).
      An env var, not a Settings control; a per-user setting in the UI is still open.
- [x] **Derive the encryption key and version the ciphertext** [S10]. The 32-character key is used
      raw. Accept 32 random bytes, add a version prefix, migrate with `npm run rotate-key`. — done 2026-12-27:
      `auth/encryption.ts` writes `v2:` values under an HKDF-derived key and still reads unversioned ones;
      `ENCRYPTION_KEY` is 32 characters or more (generated ones are 64 hex); `rotate-key` moves old values over.
- [ ] **Generate the database password** [issue 7]. It is `password` on a loopback-only port.
      New installs only; an existing volume keeps its password.
- [x] **Agent: ignore `workingDirectory` on create, or sign it** [A7]. It is honoured and unsigned.
      Signing it is a wire change (protocol 3); ignoring it is not. — done 2026-11-16: `ReadAction` no longer reads it, so create ignores it
      (update still takes it as a signed top-level field); `TaskCreate_Event_IgnoresUnsignedWorkingDirectory` pins it. No wire change.
- [x] `small` **Agent: no handler may throw unhandled** [A8]. Two async-void handlers can end the
      process until the self-heal restarts it. — done 2026-11-27: `AgentService.Safe` wraps all 11 `_socket.On` handlers and the `OnConnected` hello in a catch-and-log; `Safe_swallows_and_logs_an_exception_thrown_after_an_await` pins it. No wire change; needs an agent republish.
- [x] `small` **Agent refuses a non-loopback `http://` server URL without an explicit override**
      [S21], and the MCP server warns for the same in `CRONSOLE_API_URL` [B7]. — done 2026-12-04: `AgentConfig.InsecureServerUrlRefusal`
      exits at startup on plain `http`/`ws` to a non-loopback host unless `CRONSOLE_ALLOW_INSECURE_SERVER=1`; the MCP server's
      `insecureApiUrlWarning` prints a stderr warning (not a refusal). Needs an agent republish.
- [x] `small` **Boot does not wait on the registry fetch** [S15]. Add a timeout and stop awaiting it
      before `listen`. — done 2026-12-08: `startCatalogRefresh(bootWaitMs = 5000)` races the first sync against a 5 s wait, and
      `RegistryCatalogSource` gives every fetch a 10 s `AbortSignal.timeout`, so a silent registry host falls back to the bundled snapshot.
- [x] `small` **Setting a task secret is one transaction** [S19]. Two parallel writes lose one. — done 2026-12-18:
      `setTaskSecret` and `deleteTaskSecret` run read-modify-write inside `prisma.$transaction` under
      `pg_advisory_xact_lock` (`services/taskSecrets.ts`); an integration test fires eight parallel PUTs.
- [ ] `small` **Login: a second limiter keyed on email, and rehash old hashes at sign-in** [S13, S14].
- [ ] **A read-only API token** [B1]. `CRONSOLE_MCP_READONLY` hides tools; the token itself can
      still do everything.
- [ ] **Tell the browser when a Windows task fails by itself** [F11]. The backend learns of it only
      at a sync, so no desktop notification is raised.

**Low: dashboard**

- [ ] `small` **The mobile source drawer uses `Modal`** [F20]. It has no focus trap or restore.
- [ ] `small` **Rail pin controls are visible on touch** [F19]. Unpinning is solved — the Pinned
      gallery's cards carry a labelled **Unpin** button (2026-11-13). What remains is *adding* a
      pin: the rail folder row's `+` is still hover-revealed until pinned.
- [ ] `small` **A Help button in the top bar** [F17], and **load the Help Center on demand** [F18].
- [ ] `small` **An unknown path or a deleted task says so** [F23], and each route sets a page title.
- [ ] `small` **Top-bar sections are links** [F25], and sign out sits behind a menu.
- [ ] `small` **One word for one thing** [F22]: "source" not "platform", "scheduled task" not
      "routine", in the app's own text and the page description.
- [ ] **Every date and time goes through `utils/datetime`** [F21], with a 12 or 24 hour setting.
- [ ] `small` **An unsaved-changes guard on Create**, as Edit has.
- [ ] `small` **Settings import checks inside lists** [F10], a saved view's fields included.
- [ ] **Keyboard: a shortcut list, then a command palette (Ctrl+K)**.
- [ ] **Paging or virtualization for the task list** [F16]. Off-screen cards are skipped since
      2026-11-11, but all of them still mount.
- [ ] `small` **An About page that names the licence**, and **a "what's new" link** to the changelog.
      An update check stays opt-in: a default install makes no outbound request.
- [ ] **A compact density**, and remove the fixed `zoom: 1.25` on four screens. Low priority.

**Low: build, CI and tooling**

- [ ] `small` **CI installs with `npm ci`** [issue 5]. Needs lockfiles that carry the optional
      platform packages.
- [ ] **Dependabot opens major-version pull requests for security updates** [issue 6].
- [ ] `small` **`/doctor` reports when `node_modules` lags the lockfile** [S23].
- [ ] `small` **The secret scan catches a random string in a fallback** [A1]. gitleaks missed the
      pairing secret that started the audit.
- [ ] **Tests for the agent's scheduler, history reader and socket wrapper** [A10]. Move validation
      into pure helpers first.
- [ ] `small` **The agent test server moves off port 3000** [A11].
- [ ] `small` **Log rotation in the launcher** [S22].
- [ ] `small` **`Register-CronsoleStack.ps1 -Unregister`** [C9]. Removal is manual elevated steps.
- [ ] `small` **`frontend/.env.example` stops telling you to hand-sign a token** [B3].
- [ ] `small` **Frontend leftovers**: delete `tailwind.config.js` (unused under Tailwind v4) and
      `utils/bulkReport.ts` (imported only by its test), make the two kanban columns one component,
      and replace the two default-filter settings with one "Opening view" picker.
- [ ] **The MCP server installs without a clone** [B4]: `prepare` build, `repository` and `author`
      fields. 🔒 Needs owner to publish it to npm.

**Low: docs and housekeeping**

- [ ] `small` **README corrections**: a status badge that matches the version, CI and release
      badges, issue-template links, a screenshot caption that matches the screenshots, the
      organisation in the footer, and "English only".
- [ ] **README: a short dashboard recording and a "Why Cronsole" comparison.** See also *Richer
      copy for the front door* under Post-launch.
- [ ] **Split the changelog**: `[Unreleased]` and the latest release stay in `docs/CHANGELOG.md`;
      older entries and the two narrative appendices move to `docs/changelog/`. It is 1.1 MB.
      **Done when** every link into `CHANGELOG.md` still resolves: this file's collapsed phases,
      the Help panel (`docsLinks.test.ts`) and other repos' deep links, and
      `scripts/check-doc-links.mjs` is clean.
- [ ] **Shorten changelog entries to what the user sees.** Three exceed 4,000 characters.
- [x] **Trim `AGENTS.md` §9 to one-line rules that link to `DESIGN_NOTES.md`.** It is 93 KB and
      loads into every agent session. — done 2026-12-16: the full §9 moved verbatim to
      `docs/INVARIANTS.md`; `AGENTS.md` keeps one line per area and is 1,139 → ~150 lines.
- [ ] **A fresh install's Compose project and database are named `cronsole`**, with `taskhub` kept
      by an override for an existing volume.
- [ ] `small` **Remove what the rename left behind**: `scripts/rename-stage1.mjs`,
      `rename-stage2.mjs`, `Migrate-ToCronsole.ps1`, the four `taskhub_*` test reports, the unused
      logo variants and `preview.html`, and the stub folders `docs/agent-tools/` and
      `docs/resources/`.
      **Done when** no link from another org repo points at a deleted path; search the org first.
- [ ] `small` **`DESIGN_NOTES.md` counts 38 MCP tools** (37 without the gated `delete_task`),
      matching the `registerTool(` calls in `mcp-server/src/tools.ts`. Lines 139 and 255 say 37.
- [ ] `small` **Rename "Claude Code routines" in the troubleshooting headings** (docs sweep, 2026-11-13).
      `https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html` headings #45, #50 and #95 still say "Claude routines" (vendor rename to
      "scheduled tasks", repo-docs-builder §0). A heading rename changes its anchor, so the docs sweep left them.
      **Done when** the three headings say scheduled tasks and every in-repo reference (`AGENTS.md`, `skills/`,
      the help panel's deep links, `frontend/src/data/__tests__/docsLinks.test.ts`, `docs/CHANGELOG.md` links) and
      the homepage point at the new anchors.
- [ ] `small` **Rename "Claude routines" in the app's page metadata** (docs sweep, 2026-11-13).
      `frontend/index.html` line 8 still says "Claude routines" (vendor rename, same as above); it is markup, so
      the docs sweep did not touch it. **Done when** the page text says Claude Code scheduled tasks and no test or
      in-app string depends on the old wording.
- [ ] 🔒 Needs owner — **GitHub description and topics.** The description says "Claude Code
      routines" (renamed "scheduled tasks" in #390) and omits n8n. The audit's six new topics
      (`windows-task-scheduler`, `cron`, `mcp`, `n8n`, `self-hosted`, `local-first`) would make
      eleven, and only `mcp` is in the org's shared vocabulary, which allows 4–5 per repo. Either
      swap a current topic for `mcp`, or extend the org vocabulary first, on purpose.
- [ ] 🔒 Needs owner — **Decide who may write to the clone folder on your machine.**
      `Protect-RepoFolder.ps1 -Check` lists eight other writers; locking it removes their access.

#### Carried from Phase 4, 2026-11-11

Two items left open above the release line, where the routine never looks.

- [ ] **Stamp the demo build** *(Homepage refresh, 2026-11-09)* — **What:** add a `<meta name="build" content="<sha>">` tag to the demo's page, set to the commit SHA at deploy time, as Incubate's boilerplate does. `Get-SurfaceDrift.py` finds no build stamp on https://cronsole-demo.ai-automation-tools.dev/, so a stale deploy can't be told from a current one. **Done when:** `Get-SurfaceDrift.py` shows the cronsole demo `current` after a deploy.
- [ ] **Rename at the source where the platform allows it** — Gemini's `PATCH` takes
      `display_name`; a connector that gains the verb drops the `nameSource` marker for its rows.
      **Windows is not planned** *(owner's decision, 2026-10-23)*: a Cronsole rename stays a label,
      and the real Task Scheduler path shown under the title is enough.

<a id="native-run-policy"></a>

#### 🔴🔴 Top priority — requested 2026-11-06: native scheduler reliability — shipped 2026-11-06, Tier 2 closed the same day

Native tasks should be a real alternative to Windows Task Scheduler, not only for checks. Measured
against 215 real Windows tasks, the blockers were the scheduler, not the job types: 131 need more
than an hour, `tick()` ran every job in series so one slow job held up all of them, 40 rely on
catching up a missed start, and there were no retries. Design in
[ADR 0004](adr/0004-native-run-policy.md).

- [x] **Independent runs, with an overlap rule** — each due task starts on its own; a task still
      running at its next due time is skipped (default) or has one run queued. Run now on a running
      task is refused.
- [x] **Time limit up to 24 hours** — `MAX_EXEC_TIMEOUT_MS` 60 min → 24 h, default unchanged at
      5 min, and the limit shown and editable on the form (it was MCP-only, and a UI edit dropped it).
- [x] **Retries** — 0–5, 1–60 minutes apart, for runs that ran and failed. Never for checks, never
      for a run that could not start, never for Run now. Only the final attempt notifies.
- [x] **Catch-up** — a run missed while Cronsole was down runs once when it is back, if the task
      asks for it.

**Tier 2 — reasons to prefer native** *(requested 2026-11-06)*:

- [x] **Run after another task** *(shipped 2026-11-06)* — a native task can start when another native task finishes
      (on success, on failure, or either), with or without a schedule of its own. Chaining between
      tasks rather than ADR 0002's `SEQUENCE` steps inside one: each link keeps its own history,
      retries and secrets. Cycles are refused at save.
- [x] **Send a message** *(shipped 2026-11-06)* — a create-form preset that writes an HTTP job for Discord, Slack, ntfy
      or a generic webhook, with the URL as a `${secret.…}`. ADR 0002's `NOTIFY`, unblocked by
      ADR 0003, as a preset rather than a fifth job type.
- [x] ~~**Tell me when this fails**~~ — *covered, not built (2026-11-06).* A user has one notification channel whose empty task list means "every task", so a per-task off switch has nothing to write. Chaining a *Send a message* task **on failure** gives the per-task message directly, with its own history.
- [x] **Pass named variables through** *(shipped 2026-11-06)* — a per-job, explicit list of the backend's own environment
      variables to hand the child, refusing Cronsole's secrets by name.

Docs sweep after Tier 2 *(2026-11-06)*: UI User Guide (four job types, Run settings, Pass through), FEATURES, the diagnostics remedy, an MCP description and the Connect Pack (v1.16) now describe the same native scheduler.

<a id="gemini-usability"></a>

#### 🔴🔴 Top priority — requested 2026-08-25: Gemini usability

Reported after the first week of real use: *"you have to manually configure MCP servers for each new
task."* True, and the cause was not the form. It was a **premise in the invariant that live use
falsified.**

> **A and B shipped 2026-08-25** — saved MCP servers with a one-gesture rotation, and Duplicate.
> **C shipped 2026-08-31** — *Replace credentials* became *Recreate with changes*, so a prompt or a
> schedule can be changed on the one platform where editing is impossible. **D shipped 2026-08-31**
> too — a Gemini template family, and with it the finding that a hosted-agent template is a prompt
> *plus a grant*. **E and the skill gap shipped 2026-08-31 too** — a server-side prompt preflight
> on both surfaces, and §2a of `task-authoring.md`. **The block is closed.** The diagnosis that
> follows is kept rather than trimmed: it is the reasoning that changed a §9 invariant, and the next
> rule whose stated reason is a lifecycle claim should be re-read the same way.

§9 says a credential Cronsole hands to a platform is *"used once and stored nowhere"*, and the
recorded reason is **lifecycle rather than caution** — "the value is needed exactly once". That is
true of one create and false of every workflow built on it. The value is needed once **per trigger**:

| When | What has to be retyped |
|---|---|
| A second task using the same MCP server | name, URL, **token** |
| **Any prompt edit** — which is the ordinary case, because a trigger is immutable | name, URL, **token** |
| A token rotation | name, URL, token **× every trigger that used it**, from memory |

The third is the one with no answer at all today. Rotate a Resend key and every Gemini task breaks
**silently**; nothing on any screen says which tasks used that server, and the repair is one modal
per task. The reporting session hit three prompt-shaped failures in a row, and each one cost a full
re-entry of a credential Cronsole had deliberately forgotten.

**The precedent that unblocks this already ships.** Cronsole *already* stores the **Gemini API key** —
AES-256-GCM at the application layer, write-only, no reveal endpoint, last four characters only
([`services/geminiTriggers.ts`](../backend/src/services/geminiTriggers.ts)). That key creates, runs,
pauses and deletes **every trigger in the project**. It is strictly more dangerous than the MCP
bearer token beside it. So the rule was never "Cronsole must not hold a credential for this
platform" — it holds a bigger one. It was a lifecycle claim, and the lifecycle turned out to be
wrong.

> **The invariant changed rather than being deleted** *(done 2026-08-25)*. What survives is the part
> that was always right: **no route returns a stored value**, and a task stores a **reference, never a
> value** ([ADR 0003](adr/0003-per-job-secrets.md)'s rule one layer up). What went is "stored
> nowhere" — and §9, the skill's invariants table, the Sources Guide, the UI guide, the help topic and
> **the create form's own sentence** all moved in the same commit, because a form still promising the
> token is kept nowhere must not survive one commit past the day it stopped being true. The form now
> says both: typed inline it is kept nowhere, saved as a server it is stored here, and the second is
> what it recommends for anything you will use twice.

- [x] **A. Saved agent tools — presets on the connection** — **shipped 2026-08-25**. A named record
      holding `{ name, url, headers }`, headers encrypted with the key already used for
      `PlatformConnection.config`. The create form becomes a checkbox — `☑ resend` — instead of three
      fields. **A task stores the preset's name, never its headers**, so every existing reader (task
      metadata, export, archive, a log line, an MCP tool response) is unchanged and none of them can
      leak a value that is not there. `toToolSummary` / `readAllowlist` keep refusing to parse
      `headers` for exactly the reason they do now.

      **The feature this is really for is rotation**, which today has no path at any price: edit the
      preset once, and Cronsole lists every trigger that references it and recreates them — a
      **fan-out that reports per task**, never one verdict over the batch (§9). A trigger whose
      replacement was created while the original survives is a **failure**, as it already is in
      `rotateCredentials`: the schedule now fires twice.

      **Both open sub-questions settled by building it.** Storage is a field in the encrypted
      `config` blob, not a row: it needs no migration, inherits the AES-256-GCM the API key already
      has, and *"which triggers use this"* turned out not to need a query at all — it is a filter over
      one user's Gemini tasks, which is a few dozen rows. A preset edit **does not** recreate eagerly;
      *Push this credential* is a separate, confirmed gesture, because a save that silently rebuilt
      every trigger would be the largest blast radius in the product hiding behind the smallest button.
      One constraint the design added: **a preset's URL is unique**, because a synced trigger reports
      `{type, name, url}` and nothing else — two presets on one URL would make the usage count
      unanswerable and a rotation would rebuild the wrong triggers.

- [x] **B. Duplicate a trigger** — **shipped 2026-08-25**. Cheap and immediate: reach is already read back into
      `metadata.tools`, and `RotateCredentialsModal` already prefills a whole tool list from it. With
      **A** in place, "another one like this" is two clicks and no credential at all — which is how
      it shipped, on the same day. A *hand-typed* server is **dropped rather than copied hollow**:
      Cronsole never read its token, and a server the new trigger cannot authenticate to fails later,
      on a schedule, as somebody else's 401. The schedule is converted back to the user's zone on the
      way in, or a duplicate of an 08:00 local trigger is created at 08:00 UTC.

- [x] **C. Generalize *Replace credentials* into *Recreate with changes*** — **shipped 2026-08-31**.
      The machinery existed and carried only a tool list; it now carries a **new prompt or schedule**
      too (`RecreateChanges`), so Gemini's immutability stops being a wall for the case that actually
      hurts — iterating on a prompt. **`updateAction` and `updateSchedule` stay honestly
      `unsupported`**: they mean *change in place*, `PATCH` cannot do it, and a recreate is a
      different act that the UI names as one — but both refusals now **name the recreate path**
      instead of reading as a dead end, which was the discoverability half of the item.

      **Two rules the build added.** An omitted field is read **off the platform** a moment before
      the rebuild rather than resent from the Cronsole row, or rotating a token silently reverts a
      prompt edited in Google's console; and the row is written afterwards from **what the platform
      reports the replacement to be**, never from the request — [#82](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#82)'s
      shape, where the write spelling and the read spelling of a prompt are not the same.

      **And it surfaced a latent defect nothing would have reddened**: a rebuild sent the platform's
      stored expression back verbatim while `createTrigger` writes `time_zone: UTC` unconditionally,
      so a trigger made in Google's console at 09:00 New York was silently rebuilt at 09:00 UTC.
      Inherited schedules now go through `shiftCronToUtc` like every read does. That is the third
      time on this connector that the bug was **a field read in one vocabulary and written in
      another** (#82 the prompt, #83 the executions array), and the first found by widening a verb
      rather than by driving the API.

- [x] **D. A Gemini template family** — **shipped 2026-08-31**. Three templates in a **Gemini
      Triggers** pack: *Daily Digest by Email*, *Weekly Repo Report*, *Page Watch* — extended rather
      than `core`, like the Claude routines, because the platform is a `v1beta` preview that needs an
      API key on the connection.

      **What the build found is that a hosted-agent template is not a prompt, it is a prompt plus a
      grant.** Every other template in the catalog describes something to *run*; an agent has to be
      *given* reach as well, and the two are not separable — a digest prompt with no mail server
      finishes `completed` and mails nothing, which is the failure `list_platform_runs`' step list
      exists to make visible. So `agentTools` is a field on the template (and its own Prisma column,
      not a second meaning for `nativeJob` or a corner of `parameters`), and the Apply screen states
      the grant **before** the button rather than confirming it after: §9 already says reach is the
      consequential half of creating an autonomous task, and that argument does not start at the
      connector.

      **The credential rule needed nothing new, which is the point.** The registry schema reads
      `type`, `name` and `preset` — there is no `url` and no `headers` for a token to sit in, at
      either end, so a published template cannot carry one and no reader downstream is a forgotten
      `delete` away from publishing it. `toToolSummary` / `readAllowlist`'s rule, one layer up.
      `preset` may hold a `{{placeholder}}`, so the digest template makes *which saved server* a
      parameter, and `resolveToolPresets` refuses an unsaved name with the list exactly as it already
      did — the apply path needed no branch of its own for it.

      **And driving the apply live found a defect no test could**: the
      `refusedBeforeCalling` split shipped on `POST /api/tasks` and never reached
      `POST /api/templates/:id/apply`, so *"No saved MCP server called X. Saved servers: resend."* —
      a mistake carrying its own fix — arrived as a `500`, telling the caller to retry a request that
      can never succeed. Both suites were green because both stub the connector. The route's own
      comment already stated the rule while applying half of it, which is
      [#77](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#77)'s
      shape one more time; the reusable rule is that a connector gaining a new *kind of answer* is a
      grep for every caller of `createTask`, not a fix to the route the report names
      ([#87](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#87)).

      One thing the gallery needed that the app did not: **a fourth target mode**. `direct`,
      `session` and `manual` could not hold Gemini — a real controller, but only once an API key is
      on the connection, which a static page can no more know than it can know about a Claude
      session. Calling it `direct` promises a one-click apply that fails; calling it `manual` hides a
      connector that works.

- [x] **E. Prompt preflight at create** — **shipped 2026-08-31**. The three failures of 2026-08-25,
      each caught before the trigger exists: a prompt that **asks the user a question** or hands back
      a choice (an unattended agent stalls — nobody answers at 15:00 on the 1st), **pasted gutter
      characters** (`▎`, box rules, zero-width spaces) that chop the instruction into fragments, and
      an **email instruction with no recipient**. A **warning, never a refusal**, as specified —
      nothing gates the submit button, and the panel says so out loud, because a reader who cannot
      dismiss a note by ignoring it stops reading the panel.

      **Two things the build settled.** It is the **server's** judgement
      (`services/promptPreflight.ts`, `POST /api/tools/prompt-preflight`), not a browser lint: a
      second copy would be free to disagree with the one an MCP-created trigger is judged by, and
      the MCP surface has no typing moment at all — so the same warnings ride back on the create
      response and `create_gemini_trigger` reports them. And the response carries **`checked`**
      beside `warnings`, because an empty list otherwise cannot be told from a preflight that
      silently did nothing — the schedule-conversion rule (*a refusal must state its reason*) applied
      to a check that found none.

      It renders in **two** places, and the second is the one that matters more: `RecreateTriggerModal`
      is where a Gemini prompt is normally written, since the platform's definition is immutable and
      every edit after the first arrives there.

      One thing found while wiring it: the create toast still told people to add network-allowlist
      domains **in Google AI Studio** — the last of the AI Studio references, in the one sentence a
      user reads immediately after creating a trigger whose sandbox reaches nothing.

**MCP server — one real gap, and one thing that must wait for A.**

- [x] **`list_platform_runs` + `get_run_output`** — **shipped 2026-08-25.** The two
      routes shipped 2026-08-25 with no wrapper. An agent asked *"why did my scheduled task fail?"*
      can currently reach only `list_run_history` / `get_task_history`, which read `ExecutionLog` —
      **runs Cronsole performed**, which on Gemini, GitHub Actions and Vercel is empty *by design*.
      So the one question an assistant is most often asked about a scheduled task is the one it
      cannot answer, on the sources where the runs actually happen. Read-only, no new logic, and it
      is what the 2026-08-25 session had to drive by hand. Output stays **per opened run** — a
      transcript is ~90KB — and the tool truncates at 4000 characters by default, announcing the cut
      rather than returning a short answer that reads as a complete one.

      **Driven live against a real Gemini trigger before shipping**, because the tool suite stubs the
      HTTP client and so can only prove the wrapper agrees with itself (§8). Both response shapes
      matched, and the run that came back is the argument for the step list: `completed`, 8 steps,
      the last two `resend:send-email` and `model_output` — the same status a run that silently
      skipped the mail would carry. The 400 path was driven too, on a Claude task: a platform that
      publishes no run history is reported as a **fact rather than a tool error**, or an assistant
      would call Vercel Cron broken for behaving exactly as designed.
- [x] **Creating a Gemini trigger over MCP** — **shipped 2026-08-25 as `create_gemini_trigger`**, its own tool rather than a `platform` on `create_task`: the unit of work is a **prompt**, so none of that tool's command, tokenization or no-shell guidance applies, and the native creates already split on exactly that. It was held
      back deliberately until presets existed, and now they do: an agent names a preset and the
      credential never crosses the MCP boundary, which is `${secret.NAME}`'s shape one layer up.
      Without them this would have meant an assistant handling a bearer token in a tool call, which
      is worse than the friction that block was about. Note also that
      `CREATABLE_PLATFORMS` (`mcp-server/src/tools.ts`) stays the pair it was — the separate tool made
      widening it unnecessary — and `create_task` now names the tool that owns this platform instead.

      **Driving it live found two defects in the path it wraps, both fixed here.** The connector's
      `describeGrant` sentence — what a create actually granted, and where a supplied credential now
      lives — was being built and then **overwritten** by the route with `'Task created successfully'`,
      so it reached nobody: #65's shape, a thing produced with no reader. And every connector refusal
      on a platform that declares `create` was a **500**, so *"no saved MCP server called X, saved
      servers: resend"* — a mistake with the fix in the message — arrived in the same register as
      "the platform is down". `refusedBeforeCalling` is now the create-path twin of `runTask`'s
      `ran`: a refusal reached without contacting the platform is a **400**, because retrying an
      identical bad request never helps.
- [x] **Not `rotate_credentials` over MCP** — decided 2026-08-25. It takes credential *values*. It
      stays UI-only, and this line exists so the absence reads as a boundary rather than an oversight.

**The skill — one gap, and it is the one that caused the failures above.**

- [x] **How to author a prompt for an unattended agent** — **shipped 2026-08-31** as **§2a** of
      [`references/task-authoring.md`](../skills/cronsole/references/task-authoring.md), which was
      entirely Windows-command-centric and said nothing about the unit of work on a hosted
      source. Three rules, all paid for on 2026-08-25: **never let the prompt offer a choice**
      (a question becomes a stall when nobody is there to answer it — give the parameter or tell it
      to pick); **always instruct it to report failure explicitly** (an agent that cannot finish a
      step narrates success instead); and **read the step list, not the status** — `completed` means
      the agent finished its turn, so a run that researched, wrote and never mailed anything is
      `completed` too, and only the steps say so.

<a id="requested-2026-08-25"></a>

#### 🟢 Requested 2026-08-25 — all three closed the same day

In-app failure logs, Gemini agent extensibility, and a Sync reported as missing a task. **Closed
the day they were asked** — the first shipped, the second was researched by driving the API and
then built out over the block above, and the third did not reproduce. The full record, including
what was eliminated on the one that did not reproduce, is in
[Part II](#shipped-2026-08-25--logs-extensibility-and-one-investigation).

<a id="sources-onboarding"></a>

#### 🔴 Requested 2026-08-24 — source onboarding

Five requests about **sources**: how a new user meets them, how the set is managed, and where the
things that are *not* sources ended up. **Four shipped the same day** (see
[Part II](#shipped-2026-08-24--source-onboarding)); what is left is the one half that needs a
credential nobody has checked in.

**The three decisions taken first, kept here because the items in Part II are the record of what
was built and these are the record of why it took that shape:**

1. **The Platforms tab becomes the Sources tab.** It already holds the capability matrix, the
   Claude and GitHub panels and the quick links — it *was* the sources screen under a name that
   described the code rather than the user's question. Rebuilt as **Your sources · Available ·
   Quick links · Add a custom source**, rather than standing up a second screen about the same
   four platforms, which is the §11a drift shape.
2. **The rail gets two buttons, not three.** *Explore sources* and *Manage sources* deep-link into
   that screen's two halves; **Add a custom source** lives on the screen, reached from Explore.
   Three controls stacked in a 240px rail is furniture, and Explore/Manage are two views of one
   list.
3. **A fresh install shows Windows Task Scheduler and Cronsole-native.** Claude Code and GitHub
   Actions are opt-in from Explore. Visibility is the **union** of the preference, the platforms
   holding tasks, and the platforms with a connection — so opting in is additive and *no source
   holding a task can be hidden*.

- [ ] 🔒 Needs owner — Partly shipped: **GitHub Actions — verified against a real repository** *(2026-08-24)*. Connected with a PAT,
      watched two repositories, and synced: **3 tasks**, two with their crons read UTC-for-UTC
      (`10 13 * * *`, `20 13 * * *`) and their real run outcomes, the third kept with
      `schedule: null` **and a reason** because its workflow file is genuinely malformed YAML — the
      *"could not read ≠ has no schedule"* rule doing exactly its job on a file nobody planted.
      The pass found a real defect and it was not in the read path: a plain **Sync** could never
      adopt a newly watched repository, and reported success on every press
      ([#75](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#75)) —
      fixed the same day.
      **Left, and only reachable by waiting or by breaking something on purpose:** a revoked scope
      mid-life must **throw** rather than retire every tracked workflow, and GitHub's silent 60-day
      auto-disable must surface as health with GitHub's own reason. Both paths have unit coverage;
      neither has been seen live.

<a id="native-job-types"></a>

#### 🔴🔴 Top priority — requested 2026-08-15 — closed

Four items requested after the dashboard IA redesign landed, plus two the theme work carved out.
**All shipped**: collections, the native job types and the phone verification
([Part II](#shipped-2026-08-15--2026-08-17)); per-job encrypted fields as
[ADR 0003](adr/0003-per-job-secrets.md) on 2026-08-21; the `env` editor and the themes on
2026-08-24. One thing measuring the themes turned up could not be closed by a palette value and
moved to [P2](#open--ui--product): `--border` needs a second token.

<a id="import-sync-split"></a>

#### 🔴 Requested 2026-08-18

- [x] **Periodic sync — promoted from P2** *(shipped 2026-10-16)* *(asked 2026-08-18; the P2 line is now a pointer here)*.
      Nothing in the stack schedules a sync today: `POST /tasks/sync` has three callers — the two
      dashboard buttons, the Claude-routine create path, and the `sync_tasks` MCP tool. The only
      timers are the 45s connection-**health** poll (health is evidence, never a sync), the catalog
      refresh and `NativeScheduler`. The agent has no watcher either.
      **Refresh-only, opt-in, per connection**, interval stated and last run shown — for the reason
      above: an automated `categories` import would clear exclusions. A newly appeared *folder* is
      surfaced from the `untracked` count as a prompt, **never auto-adopted**: on this machine that
      would mean 257 of Microsoft's tasks arriving unasked. New tasks *inside* an already-tracked
      folder need nothing new — `upsertTasks` creates them on any refresh.
      **What people would otherwise do, and why it is worth building instead:** a native `HTTP` job
      posting to `/tasks/sync` works today but stores its API token in `Task.metadata` as plaintext
      — the same gap [per-job encrypted fields](#native-job-types) exists to close, and it would
      travel in exports. A scheduled Claude routine calling `sync_tasks` avoids that (the token
      lives in the host's environment) but needs Claude routines. Neither is a thing to document as
      the answer.
      **Shipped as designed:** `PlatformConnection.syncIntervalMin` (NULL = off) +
      `autoSyncAt` / `autoSyncError` (last *attempt*, so a failing platform retries once per
      interval); `services/AutoSync.ts` ticks every 60s and calls `syncConnection` — the body of
      `POST /tasks/sync`, extracted so the route and the timer cannot diverge — with
      `scope: 'tracked'` only. Control: Sources › Show details › *Sync automatically*. **Left:** an
      MCP verb (deliberately not added — the toggle is a UI preference), and surfacing a *new
      folder* as a prompt from the timer's `untracked` count (the manual sync still reports it).
      **Default flipped to on (30 min) 2026-10-19:** opt-in protected nothing, since the timer is
      refresh-only; off-by-default just meant tasks went missing until a manual Sync.

- [x] **A Monthly trigger for the Windows agent** *(surfaced 2026-08-18 by the schedule picker;
      shipped 2026-09-08)*. `scheduler-conversion.ts` had no monthly pattern, so `0 9 1 * *` fell
      to the replaced-with-hourly fallback: ~8,760 runs a year for a schedule that asked for 12.
      The `Monthly` arm now runs end to end — `WindowsTrigger.daysOfMonth`, both converter
      directions (a single day, a list and a range, all at confidence 1.0), `TriggerSpec`,
      `TriggerBuilder`, `TriggerReader`, and `canonicalizeTrigger`/`CanonicalizeTrigger` on both
      sides byte-for-byte.
      **Three shapes stayed refusals rather than becoming approximations**, and the third is the
      one worth remembering: a **specific month** (`0 4 1 1 *`) has no home in `WindowsTrigger` —
      there is deliberately no `monthsOfYear`, so it keeps the honest hourly fallback and a
      restricted-month trigger read off a machine reports *no schedule* rather than "every month";
      **run-on-last-day** is cron's `L`, already refused at the other end; and a monthly time whose
      UTC form lands on a **different local calendar date** is refused by the agent with that
      reason. That last one is the finding: the weekly arm rolls a UTC day to the local day it
      really lands on, and the obvious move was to copy it — but a week is always seven days and a
      month is not, so the same roll means the 31st in January, the 28th in March and the 30th in
      May. No single `DaysOfMonth` is right, and picking one would have run the task on the wrong
      date for eleven months of the year while Cronsole displayed the cron it was given.
      **One deployment detail is load-bearing**: `daysOfMonth` is appended to the signed canonical
      trigger string **only** for a Monthly trigger. An unconditional eighth field would have
      changed the canonical form of every Daily, Weekly and Time trigger, so a new schedule type
      would have broken every create against an agent that had not been republished — conditional,
      an old agent verifies the signature and then refuses the trigger by name, which is an error
      the user can act on. `TriggerBuilder` also gained an optional `TimeZoneInfo` so the
      offset-dependent arm can be tested at a pinned zone rather than at the runner's.

<a id="follow-ups-2026-08-13"></a>

#### 🔴 2026-08-13 follow-ups — the unfixed remainder

Left open at the end of the 2026-08-13 MCP/Claude test pass. Ordered worst-first; the three items
of that list which have since shipped are in Part II.

- [x] **A `MISSING` Claude row cannot be removed by anything** — **shipped 2026-09-25**. Delete a
      routine at claude.ai and its Cronsole row is correctly detected as `MISSING`, but
      `untrack_task` 400s for `CLAUDE_CODE` and `disconnect_claude_routine` only reaches *declared*
      routines. OAuth mode now produces tracked Claude rows that nothing in
      `PlatformConnection.config` declares, so the documented escape hatch does not cover them.
      **Fix:** `POST /:id/untrack` now checks `readRoutines(config)` for the task's externalId and
      only refuses the *declared* case (where the redirect to `disconnect_claude_routine` is real);
      an undeclared row untracks like any other platform's. The two stranded dev-machine rows are
      not touched by this change itself — they untrack normally once it ships. See
      [#94](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#94).
- [x] **Deleting *every* Claude routine left them all `ACTIVE`** — **shipped 2026-10-04**. The
      sync route skipped missing-task reconciliation on any empty listing, so removing a source's
      last task was never detected. **Fix:** `SyncOutcome.complete` lets a connector vouch for an
      empty answer; Claude's OAuth read does, and the rows go `MISSING` (then untrack per the item
      above). See
      [#95](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#95).
- [x] **Two refusal messages point at each other** — **shipped 2026-09-25 alongside the item
      above**. `delete_task` on a Claude task said *"untrack it instead"*; `untrack_task` 400s for
      `CLAUDE_CODE`; neither named `disconnect_claude_routine`. Both the REST error and the
      `untrack_task` / `disconnect_claude_routine` MCP tool descriptions now name it explicitly, and
      state the declared/undeclared split above rather than treating every Claude row alike. The
      "also forgets its API token" line was already only reachable for a declared routine (the one
      case where a token exists to forget) and needed no change.
- [x] Moved: **`list_platforms`' MCP tool description was stale** — fixed 2026-08-24 alongside the
      `access` field, see [Part II](#shipped-2026-08-24--source-onboarding).
- [x] **`update_task_schedule` echoes a next-run time it computed** — **shipped 2026-10-02**. The
      MCP line now reads *"Next run (computed by Cronsole from the cron, not reported by
      `<platform>` …)"* for every platform but Cronsole-native, whose scheduler Cronsole owns. The
      REST response is unchanged. Original finding: the immediate response
      carries `computeNextRun(cron)` while the platform's real value (Anthropic's jitter, Windows'
      trigger) only lands on the next sync. Storage converges, so this is the response shape only —
      but it is the [#42](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#42)
      shape: a timestamp whose label does not name the event that produced it.
- [x] **The sync response's `missing` is a delta, not a state** — **shipped 2026-10-09**. It counts
      rows *newly* marked `MISSING` by that pass, so it read `0` beside `count: 5` while two rows sat
      `MISSING`. `missing` is unchanged (a delta, kept for compatibility); each result row now also
      carries `missingTotal` (a count of `MISSING` rows on the platform, read after reconciliation),
      and `sync_tasks` prints the total, naming the delta only when it differs.
- [x] **Convert a multi-value hour between zones** *(carved out 2026-08-15, shipped 2026-10-05)*.
      Several hours at one minute are enumerated and shifted, in both `shiftCronToUtc` (backend)
      and `shiftCron` (browser) via one mirrored `expandHours`: `0 */6 * * *` from New York is
      `0 4,10,16,22 * * *`. Exact whenever every day fires, or no hour crosses midnight; hours that
      split across midnight on a day-restricted schedule are still refused with the reason, as is a
      multi-value hour with a multi-value minute. Three readers had to learn the list in the same
      change or it would have regressed: `describeCron` (still "Every 6 hours"), the schedule
      picker (`0,6,12,18` is `*/6`), and the Windows converter — an evenly spaced list is a
      `PT{n}H` repetition from its first hour, where it previously fell to the **replace-with-hourly**
      fallback; the reverse reader now honours a start hour off the step's grid instead of reading
      05:00-every-6h as `*/6`. Unblocked n8n's *every N hours* (N dividing 24).

**Chores, not roadmap items** *(dev machine)*: the MCP host needs a restart to load a rebuilt
`mcp-server/dist/`; the Windows task `Cronsole conversion-response probe (safe to delete)` in
`\Cronsole` is disabled and wants deleting.

---

<a id="p0-security"></a>

### 🟢 P0 — Security hardening

<!--
  Linked as `#p0-security`, not by heading slug. This heading has carried dates and been edited
  twice; each edit silently broke every link to it (found 2026-08-17 by
  scripts/check-doc-links.mjs). A heading whose text is expected to change wants a stable anchor.
-->

*Closed 2026-07-09, reopened 2026-08-13 for one gap, substantially closed again 2026-08-15, and
**fully closed 2026-08-28** when `req.user` stopped being read out of the token's claims. Every
item from those rounds is in [Part II](#completed--p0-security). New security work lands
back in this section as it is found — a closed tier is a statement about the list, not a claim that
the class is finished.*

**Reopened 2026-11-11 by a whole-repo audit.** The token model, the signed agent channel and
no-shell execution held up; the gaps are in defaults and deployment.

- [x] **Rotate and remove the committed pairing secret** — done 2026-11-11: `agent/test-server/index.js`
      carried a real `AGENT_PAIRING_SECRET` as its fallback.
- [x] **Listen on loopback by default** — done 2026-11-11: `BIND_HOST`, default `127.0.0.1`, for the
      backend; the Vite dev server follows.
- [x] **Rate-limit `PATCH /api/auth/password`** — done 2026-11-11: #419.
- [x] **Generate secrets on first run; replace the published defaults** — done 2026-11-11.
      `config/secrets.ts`. Compose carries no default values any more.
- [x] **A re-encrypting `ENCRYPTION_KEY` rotation** — done 2026-11-11: `npm run rotate-key`
      (`backend/scripts/rotate-encryption-key.ts`): new key to `.env` first, one transaction, then
      the swap; a rerun finishes an interrupted one. The KDF and version prefix followed 2026-12-27.
- [x] **Run only the agent elevated** — done 2026-11-11: `CronsoleStack` is Limited; the new
      `CronsoleAgentKeeper` starts the agent at Highest. The backend reports its own rights in
      `executionHost`. Admin work is a Windows Task Scheduler task, never a native job.
- [x] **Give the agent a log, and give agent setup a pairing secret** — done 2026-11-11: `logs/agent.*.log`;
      `setup-agent-startup.ps1` copies the secret from the backend's `.env`. Open: an install with no
      `.env` at all (the Docker quick start) still has to create one, which is the item above.
- [x] **The agent refuses to rewrite or delete under `\Microsoft\`, and validates task names** — done 2026-11-11:
      same refusal in `WindowsAgentConnector`.
- [x] **Check and lock who can write to the clone** — done 2026-11-11: `Protect-RepoFolder.ps1`;
      `cronsole status` and `Register-CronsoleStack.ps1` report other writers. Open: a program
      running as the owner can still edit what the elevated tasks run. Closing that means
      installing the agent and its launcher outside the clone (`%ProgramFiles%`).
- [x] **`cronsole update` and an Upgrading section** — done 2026-11-11: Pull, installs, MCP build,
      restart, agent rebuild when stale. The Windows guide now uses the host setup throughout.
- [x] **A built run mode** — done 2026-11-11: `cronsole mode built` (marker `.cronsole-built`):
      `node dist/index.js` and `vite preview` instead of `tsx watch` and Vite dev. Opt-in per
      machine; the install guide opts a new install in. Open: the default is still the dev
      servers, and the Docker images still run them.
- [x] **A native job timeout kills the process tree** — done 2026-11-11: Process group on POSIX,
      `taskkill /T` on Windows, and a 5s grace timer that settles the run regardless.
- [x] **A Host allowlist and a one-time setup code** — done 2026-11-11: `config/hosts.ts` gates REST
      and the Socket.IO handshake; `ALLOWED_HOSTS` adds names. `/setup` asks for a code from the
      backend log unless the request is a direct loopback one.
- [x] **A password change revokes sessions and offers to revoke API tokens** — done 2026-11-11.
      `User.passwordChangedAt`; `checkToken` refuses an older browser session. Open sockets of
      another session stay connected until they reconnect.
- [x] **Security headers and a CSP on the proxy** — done 2026-11-11: `script-src 'self'`; the two
      inline scripts in `index.html` became files in `frontend/public/`, held by a test.
      `:7373` and `:3000` send no CSP; they are loopback-only dev servers.
- [x] **Stored webhook and preset headers are dropped when the URL changes origin** — done 2026-11-11: #424.
- [x] **Small hardening** — done 2026-11-11: restore archive limits checked before inflating, a 10 MB
      response cap on HTTP jobs and checks, masking a secret cut by truncation, constant-time
      login refusal, bcrypt cost 12 with a 72-character cap.
- [x] **Small fixes, second batch** — done 2026-11-11: dialog focus no longer resets on a parent
      re-render, reduced motion applies globally, three unused frontend packages removed, and the
      agent reconnect docs match the code (a fixed 30s watchdog, no backoff).
- [x] **Scan every commit for credentials in CI, and audit shipped dependencies** — done 2026-11-11.
      The `security` job: gitleaks over the full history, `npm audit --omit=dev` at high.
      Reviewed false positives live in `.gitleaksignore`, each with its reason.
- [x] **Wire protocol 2: signed agent commands are length-prefixed fields** — done 2026-11-11: The
      pipe-joined form let a `|` inside a name or description move a field boundary under one
      signature. The backend reads the agent's version from the handshake and refuses to sign
      for any other, naming the rebuild; reads keep working. Every agent must be rebuilt with
      the backend ([#108](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#108)).
- [x] `small` **Authenticate before the large-body parser on import and restore** *(security
      sweep 2026-11-10)*. `backend/src/app.ts` mounts the 8 MB `express.json` for
      `/api/templates/import` and `/api/tools/restore` ahead of `authenticateToken`. **Done when** a
      test posts an unauthenticated large body to each route and gets 401 without it being parsed. — done 2026-11-17: PR #479 moved `authenticateToken` ahead of the large-body parser in `backend/src/app.ts`, with a test in `backend/tests/integration/auth.integration.test.ts`.
- [ ] 🔒 Needs owner — **The dev JWT in pre-public history** *(security sweep, carried)*. Confirm
      `JWT_SECRET` has changed since June, delete the three local branches that still hold it
      (`chore/auto-publish-registry`, `roadmap/auto-2026-08-18`, `roadmap/auto-2026-08-21`), and
      check the pre-org repo for the same commits.

---

<a id="-p1--correctness--honesty"></a>

### 🟠 P1 — Correctness & honesty

New correctness work lands here as it is found. Everything logged before 2026-08-16 is closed —
see [Part II](#completed--p1-correctness--honesty).

- [ ] **Stop reading an n8n "every N minutes" rule as clock-aligned `*/N`** *(logged 2026-11-19 by the upstream
      check)*. n8n 2.45 (2026-10-20) changed Schedule Trigger "every N seconds" and "every N minutes" to
      run a steady N apart, counted from when the workflow was published, instead of on clock boundaries;
      `N8N_SCHEDULER_TRIGGER_NODE_MODE=legacy` keeps the old timing and is deprecated (source:
      docs.n8n.io/release-notes). `readRule` converts `minutesInterval` N to `*/N * * * *` on the claim
      that n8n's own cron is `*/N`, so on 2.45+ the stored schedule can be off by up to N minutes with
      nothing on screen saying so. **What**: decide between refusing N > 1 with a reason (the §9 rule,
      "unavailable rather than approximate", which loses the schedule on every older instance) and keeping
      the cron but marking it approximate in `metadata.scheduleReason`; the instance version is not in
      the public API, so a per-connection setting may be the only honest switch. **Where**:
      `backend/src/services/n8nSchedule.ts` (`readRule`, the header comment), its tests, the n8n source
      guide. **Done when**: a `minutesInterval: 15` fixture yields the chosen behaviour with a test
      pinning it, and the guide states which n8n versions it is exact for.

- [ ] **Teach the Vercel connector about Vercel Schedules, the successor to Cron Jobs** *(logged 2026-12-03 by
      the upstream check)*. Vercel Schedules entered public beta on all plans 2026-11-05; Vercel's docs say
      Schedules "replace Cron Jobs" and add timezones, private function targets, one-time runs, execution
      history and a way to enable, disable or run a schedule without redeploying. Existing Cron Jobs keep
      working and a migration guide exists (sources: vercel.com/changelog/vercel-schedules-is-now-in-public-beta,
      vercel.com/docs/schedules). **Date added 2026-12-31:** Vercel says existing Cron Jobs migrate to
      Schedules automatically after 2027-06-30, once Schedules is generally available; the `crons` key in
      `vercel.json` keeps working (source: vercel.com/changelog/vercel-cron-jobs-will-migrate-to-schedules).
      Whether a migrated project still reports `crons.definitions[]` is not stated. `VercelCronConnector` reads only `crons.definitions[]` from a project, so a
      project that migrates to `vercel.json` `schedules` (or creates schedules at runtime) shows no tasks, and
      the sync reports success over nothing. It also invalidates three claims in §9 and the Vercel descriptor:
      "no run history", "no per-cron switch" and `run` refused. **What**: first read the Schedules REST API
      reference and decide (a) how a Schedule is read into a task (cron plus timezone, one-time, queue-topic
      targets), (b) whether `setStatus`, `run` and a run-history read are now real verbs, which is a
      `unsupportedVerbs` and `reportsRunResult` change per the "verb is judged by what it does" rule, and
      (c) the naming ("Cron Jobs" to "Schedules (formerly Cron Jobs)") in UI, docs and the source guide,
      headings and file names included with their deep links. A schedule may name a zone, so it goes through
      `shiftCronToUtc` or a refusal with a reason. **Where**: `backend/src/services/vercelApi.ts`,
      `vercelProjects.ts`, `backend/src/connectors/VercelCronConnector.ts`, its tests, the Vercel source guide,
      §9 and the `cronsole` skill. **Done when**: a project with only `schedules` imports its tasks, a fixture
      of the documented response shape is pinned by a test, and the capability matrix states which verbs are
      real, each backed by a read of the API reference rather than inferred. Do not call the API to find out;
      fixtures from the documented shapes only.

- [ ] **Move the backend from Prisma 7 to Prisma 8** *(logged 2026-12-31 by the upstream check)*. Prisma 8 is
      stable (8.0.1, 2026-12-22; source: github.com/prisma/prisma/releases/tag/v8.0.1) and npm `latest`; 7.10.1
      is tagged `prev`. No deadline or advisory. **What**: follow the official Prisma 7 migration guide linked
      from that release. **Where**: `backend/package.json`, `backend/prisma/`, `backend/prisma.config.ts`, every
      Prisma client call; migrations are a hold path. **Done when**: backend unit and integration suites pass
      on 8 and an existing install's database migrates without data loss.

- [x] **Move the Dockerfiles off Node 20, which reached end of life 2026-04-30** *(logged 2026-10-08
      by the upstream check)*. `backend/Dockerfile` and `frontend/Dockerfile` both start
      `FROM node:20-alpine`, so the shipped backend runs on a runtime that no longer gets security
      fixes. Node 22 and 24 are both LTS (source: nodejs.org/en/about/previous-releases); CI already
      runs 22. **What**: pin both images to the same major CI uses (22, or 24 if the suite passes
      there), with a pinned alpine tag per §3 ("never `:latest`"), and add an `engines` field to the
      three `package.json` files. **Where**: the two Dockerfiles, `backend/`, `frontend/` and
      `mcp-server/` `package.json`, and the Node row in `docs/UPSTREAMS.md`. **Hold paths**: the
      Dockerfiles need Mike's review. **Done when**: `docker compose build` succeeds, the backend and
      frontend suites pass on the new major, and `/doctor` reports a healthy stack.
      **Done 2026-10-23:** both images are `node:22-alpine3.23` (22 is what CI runs; 24 not tried),
      and `engines.node >=22` is in all three `package.json` files. Both images built from a clean
      tree and report Node 22.23; backend (1348), frontend (1207) and mcp-server (222) unit suites
      pass. Not run: the full `docker compose up` / `/doctor`, and the integration suite.

- [ ] **Move `mcp-server/` to MCP TypeScript SDK v2** *(logged 2026-10-22 by the upstream check)*.
      v2 is the stable line on `main` (released 2026-07-27, implements the 2026-07-28 MCP spec) and
      ships as `@modelcontextprotocol/server` / `@modelcontextprotocol/client`; `@modelcontextprotocol/sdk`
      1.x gets bug and security fixes only "for at least six months after" that date, so
      about 2027-01-27 (source: github.com/modelcontextprotocol/typescript-sdk README;
      migration guide: ts.sdk.modelcontextprotocol.io/v2/migration/upgrade-to-v2). We pin `^1.32.1`.
      **What**: follow the migration guide (a `codemod` package exists). `mcp-server` is already
      on zod 4 (`^4.6.7`, #355, 2026-10-23), the same major as the backend, so there is no zod pin
      left to drop. **Where**: `mcp-server/package.json`,
      `mcp-server/src/index.ts`, `tools.ts`. **Done when**: `npm test` and `npm run typecheck` pass
      in `mcp-server/`, and a hand-driven tool call against a running backend still works (the
      suite stubs the HTTP client, §8).

      *2026-10-30 — moved, one check left.* `@modelcontextprotocol/sdk` is replaced by
      `@modelcontextprotocol/server` 2.4 (`client` as a dev dependency); `npm test` (222) and
      `npm run typecheck` pass, and the built server was driven over real stdio by a v2 client:
      initialize, 36 tools listed, a call answering with the "could not reach the backend" sentence.
      The migration was three import paths and one test: an unregistered tool, the destructive-gate
      case, now rejects with a JSON-RPC `ProtocolError` instead of returning `isError`. **Left:**
      one tool call against a running backend, which no unattended run can make. Tick this when
      someone has.
- [x] **Bump the GitHub Actions to Node-24 majors** *(logged 2026-10-22 by the upstream check)*.
      GitHub removed Node 20 from Actions runners on 2026-09-23 and now runs JavaScript actions on
      Node 24 (source: github.blog/changelog/2026-09-23-node-20-is-no-longer-available-in-github-actions).
      We use `actions/checkout@v4`, `setup-node@v4`, `setup-dotnet@v4`; the latest releases are
      checkout v7, setup-node v7, setup-dotnet v6 (their releases pages). **What**: bump all three
      across the workflows and read each release's breaking-changes notes. **Where**: `.github/workflows/`
      (hold path, Mike reviews). **Done when**: CI is green on a PR that changes only the pins.
      **Done 2026-11-06:** all five workflows now pin `checkout@v7`, `setup-node@v7`, `setup-dotnet@v6`
      (and nothing else changed). Breaking notes read: checkout v6 moved HTTPS credentials to a separate
      file (the publish jobs use `ssh-key`, unaffected); setup-node v5 turns on automatic package-manager
      caching only when `package.json` has a `packageManager` field (none do). The two publish workflows
      run only on `main` / schedule, so they get their first run on v7 after merge.

<a id="connector-contract-test"></a>

- [ ] **A connector contract test — diff a real API response against what the parser consumes**
      *(logged 2026-08-25, after the fourth instance)*. Four defects in two days shared one shape: a
      field that was **present on the wire and never read**. Gemini's prompt (written as a string,
      returned as a structured array), its executions array (`trigger_executions`, not the documented
      `executions`), a failed execution's `error`, and Windows' `ResultCode` (read out of a localized
      English sentence instead of the named `EventData` field). **None is reachable from the suite**,
      because every connector test stubs the HTTP client or the agent — so the fixtures are written
      from the same belief as the code, and the two agree with each other while disagreeing with the
      platform. A green suite is evidence about Cronsole's self-consistency and nothing else.
      **The shape worth building**: capture one real response per connector (credentials stripped,
      committed as a fixture), and assert that every key in it is either consumed by the parser or
      **named in an explicit ignore list**. The ignore list is the point — it converts "we did not
      notice this field" into a line someone had to write. Refreshing a fixture against the live API
      then becomes a review of what changed rather than a silent no-op. Cheap; the expensive part is
      capturing the first response, which for a preview API means driving it by hand anyway
      ([the probe technique](../skills/cronsole/SKILL.md) is how each of these was found).

- [ ] **The E2E suite writes real rows into live data** *(logged 2026-08-23)*. A run leaves
      `\E2E\Mock Nightly Backup` tracked against the developer's own account, which then goes
      MISSING when the mock agent disconnects and sits on the dashboard forever. Same family as
      [#5a](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#5a) — the suite drives
      the live stack and leaves something behind — and it lands in the same place as the fixtures
      work in the CI item below: the mock agent needs its **own user**, not the developer's.

- [ ] **Run the E2E suite in CI — it is the only thing that renders CSS, and nothing runs it**
      *(logged 2026-08-16)*. `npm run test:e2e` sat **100% broken for a day** (18 of 18) after the
      IA redesign moved a heading every test waited on, while backend 715, integration 223 and
      frontend 541 stayed green. **jsdom does not evaluate media queries**, so the unit suite passes
      whether `hidden md:flex` is right or wrong; Playwright is the only layer that can see a
      responsive layout, a real stylesheet, or a drawer that does not open.
      **The blocker is fixtures, not the runner.** Several assertions lean on this machine's live
      data — native job-type rows, a connected agent's health dot, source counts — and the visual
      baselines are Windows-rasterized while CI is Linux. It needs (a) a seeded deterministic
      dataset the assertions can name, (b) the mock agent from `mock-agent.spec.ts` promoted to the
      shared harness, and (c) a Linux baseline set, which the per-platform snapshot suffix already
      supports. **Doing it hastily is worse than not doing it** — a flaky visual job gets disabled,
      and a disabled suite is what produced this item. Until then, `workflows.md` states the
      obligation to run it after any dashboard change.
      **Partly done 2026-11-11:** the `e2e` job runs `smoke.spec.ts` and `native-job-env.spec.ts`
      on a fresh database (backend, dashboard and Postgres on the runner). Its first run found two
      stale specs. Still open: (b) `mock-agent.spec.ts`, which expects a Windows connection a
      fresh database lacks, and (c) Linux baselines for `layout.spec.ts`.

- [ ] **System-status honesty — the standing review** *(the mechanisms shipped 2026-07-08; this
      item is deliberately never closed)*. Periodically check that no status surface has drifted
      back to asserting something it cannot evidence. **The class has returned four times and each
      return sharpened the tell**, so the item is the review, not a fix:
      - a verdict derived from a **precondition** that cannot change when the subject fails
        ([#40](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#40));
      - a real timestamp of the **wrong event**
        ([#42](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#42));
      - an **expired** observation reported in the present tense
        ([#48](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#48));
      - a **cache whose only writer runs on another code path**
        ([#66](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#66)).

      The questions to ask of any status field: *what writes it, is that what the label names, and
      is that path running in the session doing the reading?*

---

<a id="-p2--product-value"></a>

### 🟡 P2 — Product value

Shipped P2 work is in [Part II](#completed--p2-product-value).

<a id="dashboard-ia-pass-2"></a>

#### Dashboard IA redesign — pass 2 *(requested 2026-08-15; pass 1 shipped)*

- [x] **Sidebar decrowding — shipped 2026-09-09.** Four stacked bands, each with a rule, a heading
      and a fold, over 44px rows carrying a 28px icon tile: six platforms cost 264px before a single
      folder, and *Explore / Manage sources* sat below the tree, off screen on a 394-task machine.
      Now: a **filter field** narrowing the whole rail by name (presentation state, never a
      `TaskFilters` field); **Collections and Pinned as chips** (still two bands, two folds);
      **every list capped** at four rows with the remainder stated; **identity colour on the source
      glyph** now the tile is gone, with health in a gutter of its own; and a **utility bar pinned to
      the bottom** holding collapse, both source routes and the help `?`. Health stays four-state —
      exception-only was drawn and rejected, since an unconnected platform already draws no dot.
      See CHANGELOG 2026-09-09 and §9.
- [ ] **Scoping.** Views filtered to the source they make sense for; source-scoped header actions, so **Sync** and **Import** state
      which platform they mean; per-source empty states, so a connected platform with nothing
      imported says how to import from it.

<a id="open--ui--product"></a>

#### Open — UI & product

- [x] **Native script templates: timeout, optional secrets, apply reports `missingSecrets`**
      *(shipped 2026-10-14, for the ai-automation-recipes catalog)*. `execution.timeoutSec` maps
      onto a `script` template's job (`timeoutMs`, max 60 min) and exports back;
      `${secret.NAME?}` is an optional reference (empty when unset, never `missing`); template
      apply returns `taskId` + `missingSecrets`, and fills `nativeJob` placeholders from defaults
      when `parameters` is omitted. **Still open:** `execution.timeoutSec` on an `exec` /
      `commandTemplate` native template is not mapped — those store no `nativeJob` to carry it.
- [x] **Quick Links is a top-bar item, and every source has one** *(shipped 2026-10-13)*. The
      bookmarks left the Sources tab for their own section at `/links`; **Settings › Behavior ›
      Quick Links in the top bar** switches it off and folds them back under Sources, and each
      address forwards to whichever home is current. The defaults became data
      (`frontend/src/data/quickLinks/defaults.json`) and gained the web console of every source
      that has one (Gemini API, GitHub, Vercel beside Claude); `quickLinks.test.ts` fails if a
      shipped source has neither a link nor a stated reason (Windows, Cronsole-native, and n8n,
      whose address is per-instance). A default added later reaches an existing install **once**
      (`quickLinkDefaultsSeen`) and a deleted one never returns. The biweekly **Cronsole Source
      Scout** routine keeps the URLs current.
- [ ] Partly shipped: **Thin the first viewport** *(desktop and mobile both shipped 2026-08-12; the 375px
      verification is automated in `tests/e2e/layout.spec.ts`)*. **Left:** `--raised` exists and is
      applied to exactly one panel, the filter zone. Spending it across the app to build real
      hierarchy is the half of this item that has not been done.
- [ ] **`--border` does not meet WCAG 1.4.11, and needs a second token** *(carved out of the theme
      pass, 2026-08-24)*. It measures **1.61:1** in light and **1.69:1** dark against the page,
      against a 3:1 bar for non-text UI. It was raised from 1.41/1.40 as far as one token can go,
      and the test pins that floor so it cannot slip back — but the gap cannot be closed by a
      value. `--border` does two jobs: separating cards (decorative, *exempt* from 1.4.11) and
      drawing the boundary of a text input (in scope, not exempt). Reaching 3:1 needs `L=58%` in
      light and `L=37%` in dark, which would turn every hairline into a heavy rule at all **313**
      call sites, including the ~260 the rule does not apply to. The fix is `--border` plus
      `--border-strong` and a sweep of the *controls* only — a component change, which is why it
      is not in the palette pass. The test says so and will fail if someone closes it by value.

- [ ] **One Settings toggle is still vestigial** *(logged 2026-08-12, halved 2026-08-26)*.
      The dashboard used to open on **All**, which hard-set `status: any` **and** `system: include`
      — exactly what *Show disabled tasks* and the persisted system lens control, so neither
      affected the opening view. **The ownership half is fixed**: `openingFilters` now reads
      `showSystemTasks`, the setting has its own switch on the Settings screen, and the dashboard
      states the default above the list. *Show disabled tasks* is still overridden, deliberately
      for now — the status lens already prints an `N inactive hidden` chip beside **Filters** the
      moment it withholds anything, so a default there discloses itself where the ownership one did
      not. Decide between making it apply too, repurposing it, or deleting it — but do not leave a
      setting that looks like it does something and doesn't.
- [ ] **Restore's plan doesn't check that a task's action points at anything that exists**
      *(logged 2026-07-31)*: add an **advisory** column reporting, per file, whether the action's
      executable and file-looking arguments resolve on this machine. Not a refusal — an executable
      missing here may exist on the machine being restored to.
- [ ] **Task-detail trust indicators — say how old the truth is, per task**: last
      platform-confirmed sync, last agent result, and Windows' own `lastTaskResult` in the modal.
      *(The 2026-08-12 review adds a fourth: whether the displayed action was reported by the
      **current** agent version — an un-republished agent omits fields rather than erroring, so a
      stale panel and a correct one look identical.)* The dashboard health strip answers this at the
      *platform* level; the per-task half is open.
- [x] Moved: **Optional periodic Windows sync** — moved to
      [Next up](#import-sync-split) on 2026-08-18, alongside the Import/Sync split it belongs with.
- [ ] **UI polish pass**: full-path tooltip/copy on truncated task paths · Apply-modal footer
      crowding · Help Center reachability at ~720px · the two dev-mode Socket.IO console warnings
      (worth clearing before any demo capture — they bury real console errors).
- [ ] **Onboarding becomes contextual instead of global** *(sharpened 2026-08-12)*: the banner
      lives in `Dashboard.tsx` **above the tab switch**, so it rides along on Templates, Tools and
      Platforms too, and clears only on an explicit click. Auto-retire it once the user has
      imported, created or starred; replace it with per-tab first-use cards, which is where the
      advice is actually actionable.
- [ ] **Console noise in user-facing flows**: the worst calls carry task names, native paths and
      full command lines — `grep -rn "console\." backend/src frontend/src` for the current set,
      because the count written here (37 + 3, on 2026-08-12) had drifted to 45 + 4 by 2026-08-25
      with nobody noticing, which is the argument for not writing counts into prose at all. Mostly —
      `routes/tasks.ts`, `WindowsAgentConnector.ts`, `NativeScheduler.ts`, `TaskService.ts`,
      `AgentManager.ts`, `Dashboard.tsx`. Do it with the structured-logging work under *Production
      operations*: levels + redaction, with full command lines behind an explicit diagnostics
      export rather than on by default.
- [ ] **Native task follow-ups**: a `CLAUDE_PROMPT` job type, and a lock before
      multi-instance (Redis was removed from the stack unused on 2026-11-11; add it back with this).
- [ ] **Template registry — optional follow-up**: index signing, beyond the per-file sha256.
      Signatures stay optional for another repo's catalog, so the gallery keeps listing Edge-Radar,
      Edge Spectrum and AI Automation Recipes; `registry-site/README.md` › Other catalogs says so.
- [ ] **Cross-platform template targets — follow-up (b)**: real export artifacts (cron line,
      launchd plist, Claude scheduled task payload). Lands as connectors and the POSIX agent do.
- [ ] Partly shipped: **Per-user monitoring/notification channels — webhook shipped 2026-09-04** *(requested
      2026-09-04)*. A user's own opt-in run-outcome notifications, off by default, with a choice of
      which outcomes to hear about — distinct from `CRONSOLE_FAILURE_WEBHOOK_URL`
      (`services/FailureNotificationService.ts`), which is an operator-wide env var, configured
      outside the app, that only ever spoke about failures. That one stays as the zero-config
      fallback for a single-user install with nobody signed in to flip a toggle; a user's own
      `NotificationChannel` takes over the moment it's enabled. See CHANGELOG 2026-09-04.
      **Resend (email) shipped 2026-09-04** as a fourth payload shape, alongside generic/discord/
      ntfy — the one shape with its own `to`/`from` fields rather than a bare URL, since sending
      mail needs a recipient and sender a generic POST doesn't. The API key still rides in the
      existing `headers` field; no new credential-storage shape was needed. A help topic on the
      section covers setup recipes for all four (`https://cronsole.ai-automation-tools.dev/docs/ui-guide.html` §
      *Setup recipes*).
      **Per-task scope shipped 2026-09-05** — *Which tasks*: all tasks (default) or only specific
      ones, an empty `taskIds` meaning "every task" rather than a second mode flag. The route
      verifies task ownership before saving; no join table, since a dangling id from a deleted task
      just matches nothing at read time.
      **Left**: channels beyond a webhook (SMS, push via a vendor SDK); a delivery history/log
      (today a failed send is only a `console.warn`); and a rate limit or digest mode for a
      flapping task, which could otherwise fire a request per run.
- [ ] **Settings agent-pairing panel** *(deferred)*: waits on the per-user pairing-code flow.
      **Concrete gap found 2026-09-07**: this is also why the Sources tab has no disconnect/remove
      control for `WINDOWS_TASK_SCHEDULER` (and will not for a future macOS/launchd agent either) —
      unlike GitHub/Vercel/Gemini, an agent-paired platform has no `PlatformConnection` row to
      delete. Today `AGENT_PAIRING_SECRET` is one shared env var (`ws/agentAuth.ts`) mapping every
      authenticated agent to a hardcoded placeholder user, so there is no per-agent row to revoke —
      only a global secret rotation, which evicts every paired agent at once. Real per-agent
      "remove this source" needs the per-user pairing model this bullet already waits on: an
      `AgentPairing`-shaped row keyed by agent identity, a route to disable one row, then the
      Sources-tab control.
- [ ] **Tools tab — further candidate tools** *(candidates only, none scheduled)*: scheduled
      automatic backups (backend writes, not the elevated agent) · snapshot diff ("what changed
      since your last backup"). Rule for the tab: everything on it must be genuinely cross-cutting,
      or it is a junk drawer.
- [ ] **`get_task_history` as an MCP App** *(roadmap refresh 2026-11-27)*. **What:** the tool also
      declares an MCP Apps view (`_meta.ui.resourceUri` pointing at a `ui://cronsole/run-history`
      resource served as `text/html;profile=mcp-app`, registered with `registerAppTool` /
      `registerAppResource` from `@modelcontextprotocol/ext-apps` 2.x, which is built on the
      TypeScript SDK v2 this server moved to on 2026-10-30), so a host that renders MCP Apps (Claude,
      ChatGPT, VS Code, Goose) shows a task's runs as a table: status, when it ran, how long it took.
      A host without MCP Apps gets today's text and `structuredContent`, unchanged. The view only draws
      the result it is handed: it calls no tool and holds no logic, so the "owns no logic" rule and
      `READ_ONLY_TOOLS` stay as they are. One new dependency in `mcp-server/package.json`.
      **Done when:** an `mcp-server` vitest lists the `ui://` resource with the MCP App MIME type,
      `tools/list` carries the tool's `_meta.ui.resourceUri`, and the text result is the same as
      before; the MCP Server Guide and both tool tables say which hosts show the view.
      (source: <https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/>, 2026-01-26;
      <https://www.npmjs.com/package/@modelcontextprotocol/ext-apps>, 2026-10-27)
- [ ] **The MCP tools say which ones only read** *(roadmap refresh 2026-12-11)*. **What:** no tool in
      `mcp-server/src/tools.ts` declares MCP tool annotations today, so a host has to treat every one
      of them as a possible write. `registerTools` adds them at the same one door where read-only mode
      is applied, so a new tool can't forget them: `readOnlyHint: true` on exactly the
      `READ_ONLY_TOOLS` names, `destructiveHint: true` on `delete_task` and `delete_template`, and
      `readOnlyHint: false` on every other tool. Annotations are metadata, so no logic moves into
      `mcp-server/`. Claude Code runs a `readOnlyHint` tool's calls in parallel with other read-only
      calls, so a question that needs `list_tasks`, `get_task_health` and `get_task_history` no longer
      waits on each in turn. **Done when:** an `mcp-server` vitest lists the tools through a client
      and finds `readOnlyHint: true` on every `READ_ONLY_TOOLS` name and on no other tool, and
      `destructiveHint: true` on both delete tools when `CRONSOLE_MCP_ALLOW_DESTRUCTIVE` is set; the
      MCP Server Guide says what the hints are and that they change no permission.
      (source: <https://code.claude.com/docs/en/mcp>, read 2026-12-11;
      <https://modelcontextprotocol.io/specification/2026-07-28/server/tools>, 2026-07-28)

---

<a id="-sources--where-a-task-comes-from"></a>

### 🔷 Sources — where a task comes from

> **The priority once *Next up* is clear** *(scoped 2026-08-12)*. The dashboard's first-level axis
> is the **source** a task comes from. **Seven ship as of 2026-10-04** — Windows Task Scheduler,
> Cronsole-native (split into HTTP · Programs · Scripts · Checks), Claude Code scheduled tasks, GitHub
> Actions, Vercel Cron, Gemini API Triggers and n8n. This section is the plan for the rest; the built
> ones are marked `[x]` below or in [Part II](#completed--sources). *(This line said "ships with
> three" until 2026-08-24, when it had been wrong for a day and a half — a count in prose goes
> stale on every change, which is why `PLATFORM_DESCRIPTORS` is the thing to read.)*
>
> **Read the [guardrail change](#strategy-guardrails) first**: the capability matrix makes a
> **read-only observer** an honest, complete product state, so a source no longer has to be fully
> controllable to be worth shipping. Controllers stay gated on reliability; observers do not.
>
> **Ordering principle: prefer the build that unlocks several sources over the one that unlocks
> one.** A POSIX agent covers launchd, cron *and* systemd timers with one protocol and no new auth
> story. Each cloud scheduler costs its own OAuth surface, rate limit and mental model, for exactly
> one source.

> **Finding the next source is now scheduled** *(2026-10-13)*. The **Cronsole Source Scout**
> routine runs every other week: it ranks the AI tools people use most *at the time* from public
> signals, judges each against the source rules above, and adds buildable ones here as
> `🔒 Needs owner` items. Tools that schedule work but have no API go on a dated **👀 Watching**
> list in this section, re-checked every run, so "it has no API" is a finding with a date rather
> than a reason to stop looking. First finding while setting it up: **OpenClaw and Hermes both
> ship a built-in `cron` command** (list, create, pause, run), so their jobs live inside the
> harness where no current source can see them. Both are still quick-link only,
> and the Scout is told to judge them first. A harness whose jobs are Windows Task Scheduler tasks
> (such as a DeepSeek harness) is already covered by the Windows source.

- [ ] **POSIX agent — launchd · cron · systemd timers** *(the big one, and the one that actually
      broadens the product)*: all three are **local OS schedulers**, structurally identical to
      Windows Task Scheduler — read the machine, run a thing, enable/disable. One build reuses the
      whole existing protocol: outbound WebSocket, HMAC-signed commands, the sync model, folder and
      path handling, the capability matrix. **Three of the most universal developer schedulers, one
      auth story, zero new server surface.** Absorbs the former standalone *macOS agent (launchd)*
      P3 item and the 7 catalog templates waiting on it.
      Open sub-questions: whether the agent is a .NET port (the `ITaskScheduler` abstraction ports
      cleanly) or a separate binary; per-user vs system crontab; and how a systemd timer's
      `OnCalendar` maps onto 5-field cron, which is lossy in both directions and needs the same
      honest-warning treatment the Windows trigger conversion already has.

- [x] **Verify GitHub Actions against a real repository** *(2026-08-24 — see
      [Next up](#sources-onboarding))*. The observer shape is now proven end to end, and the two
      below inherit both the pattern and its one live lesson: a connector whose tracked set is
      **declared** must say so, or its first sync silently imports nothing.

- [x] **Vercel Cron — read-only observer** *(2026-08-24)*. The second observer, and it inherited
      the whole GitHub shape: a fixed `unsupportedVerbs`, a **declared** tracked set
      (`trackedCategories` reads the watched projects out of the config — #75's lesson, applied
      before it could bite), health from stored sync evidence with no probe, a hand-composed
      connection with a write-only token, and the project as the category.
      **Where it differs from GitHub it differs in both directions, and both are worth carrying
      forward.** Cheaper: a Vercel project object carries `crons.definitions[]`, so one
      `GET /v9/projects/:id` returns every cron already parsed, already 5-field, already UTC — no
      second fetch, no YAML, no unreadable-file branch, and a cron count that is *exact* rather than
      an upper bound. That is also what makes the connect flow a **picker** rather than a paste box:
      the list is one request and already says which projects have crons.
      Poorer: **Vercel publishes no run history for a cron**, so `reportsRunResult: false` and every
      task sits at `unknown` health permanently. Scoring `enabledAt` instead would have called every
      configured cron healthy — *configured* and *working* are different claims, and only the first
      is knowable. Said in the connector, the summary, the panel, the help topic and the guide,
      because a permanent `unknown` discovered from a grey pill reads as a broken integration.
      One defect found on the way and fixed at the root: `scoreTask` dispatched on platform with the
      **Windows arm as the `else`**, so every source without its own scoring — Claude too, not just
      the new one — was told to *"republish the agent"*.

- [x] **Gemini API Triggers — the first hosted controller** *(jumped the queue and shipped 2026-08-24)*. Google
      announced scheduled **triggers** for Managed Agents on 2026-07-28, after the line below had
      already written Gemini off as quick-links-only. It is not an observer: a trigger is a
      persistent resource with full CRUD, a manual-run endpoint **and** an execution history, so
      every verb Cronsole would offer maps 1:1 onto a documented endpoint rather than onto something
      that merely resembles one.

      | Verb | Endpoint |
      |---|---|
      | `sync` | `GET /v1beta/triggers` |
      | `run` | `POST /v1beta/triggers/{id}/executions` |
      | `setStatus` | `PATCH /v1beta/triggers/{id}` `{"status":"paused"｜"active"}` |
      | `updateSchedule` | `PATCH /v1beta/triggers/{id}` `{"schedule","time_zone"}` |
      | `create` | `POST /v1beta/triggers` |
      | `delete` | `DELETE /v1beta/triggers/{id}` |
      | run evidence | `GET /v1beta/triggers/{id}/executions` |

      **Why it outranks the ordering principle above rather than breaking it.** That principle
      compares an agent unlocking three OS schedulers against *one more cloud scheduler with its own
      OAuth surface* — and it is still right about that. This is a different axis: two hosted sources
      ship today and **both are read-only**, so the matrix's whole controller half has exactly two
      inhabitants, both local. A third read-only row says less each time; the first hosted row that
      can *act* is what proves the controller shape works over an API rather than over an agent, and
      it is what the two-of-three umbrella item below is actually waiting to be interesting.
      Its auth surface is also the cheapest of any candidate — a Gemini API key in one header, no
      OAuth dance, no team scoping, free tier included.

      **Three things it does that no shipped source does.** `run` is the real scheduled invocation
      rather than a lookalike (Vercel's and GitHub's are both refused for being lookalikes) — same
      agent, same prompt, same sandbox, and Google's own docs note that pausing stops scheduled
      executions *without* affecting manual ones, so the two are the same machinery. `setStatus` is a
      genuine per-resource pause, where Vercel has only a project-wide switch. And it reports run
      outcomes, so it gets a real `scoreTask` arm instead of a permanent `unknown` — plus a signal
      neither observer can produce: a trigger **auto-pauses after `max_consecutive_failures`**
      (default 5), which is GitHub's silent 60-day auto-disable in a more honest form, with the count
      published on the resource.

      **The schedule is cron + IANA zone, which is the one place it does not fit the storage
      contract.** Cronsole stores 5-field UTC; a trigger carries `{"schedule","time_zone"}` and the
      zone is Google's, not the browser's. Cronsole writes `time_zone: "UTC"` on everything it
      creates or reschedules so the round trip is exact — and a trigger created *elsewhere* in a real
      zone is read back with its cron shifted to UTC and **the original pair kept in metadata**,
      because a shifted field that does not print what it was shifted from is the #60 shape.
      `America/Sao_Paulo` and friends have no fixed offset, so the shift is refused with its reason
      rather than approximated.

      **What it is not.** `updateAction` (editing a trigger's prompt) and `export` / `restore` are
      out of the first pass — a trigger's payload is an agent, a prompt, an environment and a network
      allowlist, and rendering that as an editable action needs a form Cronsole does not have yet.
      Absent, so the matrix reports them `unsupported` by absence, which is the honest reading:
      *not yet*, and the cell is free to change when the form exists.

      **Shipped the same day.** `GeminiTriggersConnector` + `services/geminiApi.ts` +
      `services/geminiTriggers.ts`, the `GEMINI_TRIGGERS` enum value and migration, the `access:
      controller` descriptor, a real `scoreTask` arm (including the auto-pause signal), the
      hand-composed connection panel on both source cards, a fourth arm in the create modal whose
      target field is a **prompt** rather than a command, the `--gemini` identity pair measured
      against every surface, a `HelpTopic`, a Sources Guide section, and `GEMINI_TRIGGERS` on the MCP
      filter enum. 69 new tests; backend 1040, frontend 887, MCP 193 all green.

      **Run history and run output shipped 2026-08-25.** `listPlatformRuns` / `getRunOutput` on the
      connector interface, two routes, and a second group in the Run History tab — because
      `ExecutionLog` holds only what Cronsole did, which on this source is almost nothing. It is
      also the answer to "where do I read the output": there is **no Google web UI for triggers at
      all** (their docs are entirely programmatic), so Cronsole is the only place this is visible.
      Gemini is the first implementer; GitHub Actions is the obvious second.

      **A gap this exposed, closed 2026-08-25:** the UI's Delete button was gated to a hardcoded
      `{native, Windows}` pair, so a Gemini trigger had **no delete control at all** — the connector
      implements it, `DELETE /api/tasks/:id` calls it, and the Sources tab reported the verb working,
      so the only actual path was `curl`. It now reads the server's capability matrix
      (`usePlatformDeletability`), which means the next deletable source gets the button without
      anyone widening a list. MCP's `delete_task` stays native-only by design.

      **Windows became the second implementer of run history the same day**, over a new `task:history`
      agent verb — and pointing it at a real machine an hour later found two defects a fixture cannot
      hold: a ring-buffer log makes the oldest run in view a fragment (one bucket, not one per stray
      event), and the exit code was being read out of a **localized English sentence** rather than
      the event's named `ResultCode` field
      ([#85](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#85)).
      The named-fields half needs an agent republish to take effect.

      **A boundary found afterwards, 2026-08-25**: `updateSchedule` is *cannot*, not *not yet*.
      `PATCH /v1beta/triggers/{id}` takes `status` and `display_name` and answers `400 Unknown
      parameter 'schedule'` — no `PUT`, no field mask — so a trigger's *when* is fixed at create
      time. The method is removed and the boundary is stated by absence, like every other optional
      verb. Worth carrying into the next connector: **an endpoint existing is not the endpoint doing
      what the verb says**, and only driving it says which.

      **Of the two follow-ups it deliberately left, one shipped the next day:**
      - **`updateAction`** — still open, and still *not yet* rather than *cannot*: an editable prompt
        needs a `PATCH` that takes one, and `v1beta` does not have it. The cell is `unsupported` by
        absence; the help topic says to delete and recreate.
      - **The network allowlist and tools — shipped 2026-08-25.** It got the design pass rather than
        a text field: *Tools and network access* on the create form (built-ins, MCP servers, domains),
        starting empty so a trigger made without opening it is byte-identical to one made before the
        section existed. A grant is **refused with the list, never narrowed** — an unknown tool type
        errors rather than being dropped, since a create that quietly produces less reach than the
        form showed is worse than a failure.

        The credential question it was waiting on has an answer that is about **lifecycle, not
        caution**: an MCP server's `headers` reach `createTrigger` and stop there, because the value
        is needed exactly once and the trigger lives on *Google's* side — Cronsole can avoid holding
        the token but cannot avoid handing it over, and the form says so where it is typed.
        `toToolSummary` / `readAllowlist` never *parse* those fields, so no stored object has ever
        held one. **Which forced a rotation path**, since Gemini's definition is immutable: *Replace
        credentials* builds the replacement first, inherits a paused status, and rekeys the existing
        row so favourites, collections and run history survive — a replacement that exists while the
        original does is reported as a **failure**, because the schedule now fires twice.

        **And a boundary the API does not publish:** a tool type its own supported list contains can
        still be refused by the specific agent (`filesystem` is the known case), which surfaces as a
        five-second run failure — a rejected configuration, not a failed attempt
        ([#84](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#84)).
        **A capability list is not a permission list.**

- [x] **n8n — observer that reports outcomes** *(scoped and shipped 2026-10-04)*. Self-hosted or
      cloud, one `X-N8N-API-KEY` against `{base}/api/v1`, one instance per connection — so the
      tracked set is declared and constant (`['n8n']`), Gemini's reason. Scoped against a real
      instance (90 workflows, ~20 with a Schedule Trigger), not the docs, and four facts from that
      read decide the design:

      - **A task is a workflow with an enabled `scheduleTrigger` (or legacy `cron`) node.** Manual,
        form and webhook workflows are not scheduled work and are counted out loud in the sync's
        `notes`, not silently dropped — "found nothing" and "looked at nothing" again.
      - **The schedule is not cron, and the API omits defaults.** A weekly trigger is stored as
        `{ field: "weeks", triggerAtHour: 6 }` — the Sunday is the node's *default* and appears
        nowhere in the body. The parser therefore carries n8n's per-field defaults
        (`services/n8nSchedule.ts`), and every interval with no exact 5-field equivalent is `null`
        **with its reason**: seconds, a 6-field cron with a stepped seconds field, and any
        `daysInterval`/`weeksInterval`/`monthsInterval > 1` (n8n filters a more frequent cron by
        elapsed time since the last run, which cron cannot say). `hoursInterval` is exact only when
        it divides 24. A workflow with several rules is `null` with each rule kept in metadata.
      - **The schedule is in a zone the API does not publish.** `settings.timezone` is per workflow
        and usually absent; the instance default (`GENERIC_TIMEZONE`) is not exposed by the public
        API — the live "6am" weekly fires at 10:00Z. So the connection **declares** the instance
        zone, every conversion goes through `shiftCronToUtc`, the original pair is kept in metadata,
        and with neither zone known the schedule is `null` with that reason rather than read as UTC.
      - **n8n has a draft/publish model.** The workflow body is the latest draft; what runs is
        `activeVersion` (`versionId` ≠ `activeVersionId` when they differ). The connector reads the
        published graph, or it reports a schedule that is not live.

      **Verbs.** `sync` · `listPlatformRuns` / `getRunOutput` (`/executions`, `mode: trigger` vs
      `manual` tells a scheduled fire from a click; n8n has a real page per run, so `url` is set) ·
      a real `scoreTask` arm (`reportsRunResult: true`). `run` was **refused** on day one: the public API has no
      execute endpoint, and calling a webhook is a lookalike, not the scheduled run — Vercel's
      reasoning *(overturned 2026-10-05 by the MCP door below; the REST half is still true)*. `create` / `updateSchedule` / `delete` are out: `PUT /workflows/{id}` replaces the
      whole body and collides with draft/publish. **`setStatus` is the open question** —
      `activate`/`deactivate` is real, but it switches the *whole workflow*, webhooks included, so a
      per-schedule toggle would be a control the platform does not have. First pass ships without it.

      **Shipped the same day:** `services/n8nApi.ts` + `n8nSchedule.ts` + `n8nConnection.ts` (fixtures
      copied from the live instance), the `N8N` enum value and migration, `N8nConnector` (sync, run
      history, run output, evidence-only health), an `observer` descriptor, a `scoreTask` arm, the
      connection routes (`/api/tools/platforms/n8n/{connection,timezone}`), the `--n8n` identity pair
      measured against every surface, `N8nPanel` on both source cards, a `HelpTopic`, a source guide
      and Sources Guide section, and `N8N` on the MCP filter enum.

      **Driven live the same evening** (2.91 instance, 89 workflows → 24 scheduled). The workflow
      *list* does carry `activeVersion`, so a sync costs one listing plus one execution read per
      scheduled workflow and no second workflow read. Two warnings, both true: a workflow with no
      Timezone setting of its own needs the declared instance zone (the live instance turned out to
      be `America/Chicago`, read off a run's UTC start — [#97](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#97)),
      and an every-6-hours rule is refused by `shiftCronToUtc`'s multi-hour rule.

      - [x] **Run now over n8n's MCP server** *(shipped 2026-10-05)* — n8n 1.121+ serves an
        instance-level MCP server (`{base}/mcp-server/http`, bearer token from *Settings › MCP
        access*) whose `execute_workflow` runs the **published** version through its **Schedule
        Trigger** in `production` mode — the scheduled invocation, so `run` passes the test Gemini's
        passes and the webhook objection does not apply. `services/n8nMcp.ts` speaks the three
        requests (initialize → initialized → tools/call, JSON or SSE, session closed after) with no
        SDK; `PUT /api/tools/platforms/n8n/mcp` verifies the token by handshake **and** by the tool
        being listed before storing it write-only as `mcpToken`; the n8n card gains a *Run now
        (optional)* field. `run` left `unsupportedVerbs` and stays **declared** — that list has no
        config, and this is a fact about the connection — while `runTask` names the two n8n switches
        without a token. The trigger node is named only when n8n could not pick it alone (a webhook
        beside the schedule, two schedules), so pre-2.36 instances still run the common case; a
        transport timeout re-reads the execution list (Gemini's rule). n8n is now `access:
        controller`, by Claude's declared-mode argument. `setStatus` and `create` stay refused.
        A **manual-only** workflow (the agent-runner launchers) runs in `manual` mode — its current
        version, the editor's button — because a manual trigger cannot be published and that is the
        one run it has; the mode is chosen from the graph (`planRun`), never from the row. Driven
        live both ways. Open: n8n's `execute_workflow` reports `status` and `error` only — a run that
        n8n *accepts* and then fails inside the trigger is read back off the execution list like any
        other.
      - [x] **Folders** *(decided and shipped 2026-10-05)* — the public API does not publish
        membership (`parentFolderId` is `writeOnly` in the instance's own OpenAPI; package export is
        licensed and ships whole bodies; `/rest/` refuses API keys — [#96](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#96)).
        **Chose a read-only Postgres role** over an n8n login (owner password, 2FA, undocumented API)
        and tags (hand-maintained duplicate of the folders): five granted columns, less reach than
        the API key, verified on a live n8n DB that `SELECT nodes` is denied under them. Optional
        `folderDbUrl` on the connection (encrypted, write-only, `PUT …/n8n/folder-db` verifies by
        running the real query); `services/n8nFolders.ts` reads paths via a second `PrismaClient`
        (no new dependency). **The folder is `metadata.folderPath`, not identity** — a category is
        derived from `externalId` and a moved workflow keeps its id, so folders nest *beneath* `n8n`
        through the rail's one `subfolderPath` helper, and a failed read is a warning, never
        `partial`. Open: `DB_TABLE_PREFIX`.
      - [x] **On-demand workflows** *(shipped 2026-10-05)* — the user's instance had 65 of 89 live
        workflows with no schedule (48 manual-only agent-runner launchers, 12 forms, webhooks, an
        error handler), so "a task is a scheduled workflow" hid most of the instance. Now any enabled
        trigger makes a task (`readOnDemandTriggers`), `schedule: null` with `scheduleReason` (the
        calendar's key), `never-run` downgraded to `info`, manual-only stays `ACTIVE`. Setting
        `includeOnDemand` (absent = on); turning it off deletes the rows in `PUT …/n8n/options` so the
        next complete sync cannot call them MISSING. Execution reads batched 6 at a time.
      - [x] **Default sidebar grouping** *(shipped 2026-10-05)* — no tags on any of the user's 89
        workflows and name suffixes are a personal convention, so the default groups by trigger
        (`triggerGroup`: Scheduled / Forms / Webhooks / Manual / …, most specific trigger wins, manual
        only when alone) through the same `metadata.folderPath` real folders use. Setting `groupBy`
        (`trigger` | `none`, absent = `trigger`); real folders always win when readable.
      - [x] **Sources page** *(2026-10-05)* — the *Read: using X* link sits in each card's header,
        not behind *Show details*; an `unsupported` capability cell drops stale run evidence, and a
        create refused before calling the platform (`refusedBeforeCalling`) is no longer recorded as
        a platform failure (both put false "failed" verbs on the Gemini card).
      - [x] **Rail caps** *(2026-10-05)* — the source list is never capped (visibility is already
        the user's `shownSources` choice; the cap of 4 hid the two alphabetically-last sources);
        `RAIL_ROW_CAP` raised 4 → 10 for folder lists and bands.

      **Still open:**
      - **Every-N-hours in a whole-hour zone** has an exact UTC answer (`0 */6` in UTC−4 is
        `0 4,10,16,22`); teach `n8nSchedule.ts` to enumerate it rather than inherit the refusal.
      - The legacy `Cron` node; `setStatus` if n8n ever gets a per-trigger switch.

- [ ] **Supabase `pg_cron` — read-only observer** *(next after Gemini in this section)*: the other half of the
      2026-08-12 pair. Same observer shape again, and the piece it needs that neither GitHub nor
      Vercel had is a **different kind of read**: `cron.job` is a table in the user's own Postgres,
      not a REST resource, so it is either a `pg` connection string (a much heavier credential than
      an API token, and one Cronsole would then hold) or a user-created SQL function exposed through
      PostgREST (no new credential, but a setup step). **That choice is the open question**, and it
      is why this is now its own item rather than half of a pair — it is not the same build twice.

- [ ] **Umbrella grouping for the hosted observers** *(reading (c) of the 2026-08-12 source
      decision, left open when (b) was chosen)*: group GitHub Actions / Vercel / Supabase under one
      two-level source node. A presentation question about the rail, not a data-model one — worth
      doing once three hosted observers exist, and it blocks nothing until then. **Two of the three
      exist as of 2026-08-24**, so this is one source away from being worth doing. **Gemini API
      Triggers does not move that count** even though it is hosted: it is a controller, and the
      grouping's whole appeal is that a stack of read-only rows reads better collapsed. A row you can
      act on wants its own place in the rail, not a shared drawer.

- [ ] 🔒 Needs owner — **OpenClaw cron — controller over a local CLI** *(found by the Source Scout
      2026-10-13)*. **What:** OpenClaw's built-in scheduler (`openclaw automations`, alias
      `openclaw cron`) keeps jobs inside the harness, where no current source can see them.
      **Why it is an honest door:** the docs list a real management surface — `list [--all]`,
      `get <id>` (stored job as JSON), `show`, `enable` / `disable`, `run <id>` (a manual queue of
      the real job), `runs <id>` (history with `status` `ok`/`error`/`skipped` and `completionStatus`
      `succeeded`/`failed`/`unknown`), `remove`, plus `create` with `--cron`, `--every`, `--at` and
      `--tz <iana>` — and a Gateway RPC (`cron.list`, `cron.add`, `cron.update`, `cron.run`,
      `cron.history`). It **reports outcomes**, so it can get a real `scoreTask` arm. The CLI page
      says `--json` always requests JSON; the managing-jobs page says only `get` is described as JSON.
      **Rank:** the harness is outside any traffic ranking (a local tool, not a website), so it
      is queued for being the clearest local-scheduler door found, not for popularity.
      **Size:** about n8n-sized or smaller — a machine-local reader, the Windows-agent pattern, so
      it likely rides the POSIX-agent protocol (outbound WebSocket, signed commands) rather than a
      hosted connector. **Open questions:** (1) Gateway RPC auth is not documented on the pages
      read, so the CLI is the only door confirmed; (2) the stored job's timezone field is not
      documented, so a cron with `--tz` must be `null` with a reason unless it is UTC (#60);
      (3) event schedules (`--on-exit`, `--stream-command`) have no cron form — refuse with a
      reason; (4) is it worth a bespoke reader, or should it wait for the POSIX agent to carry it?
      **Done when:** a job created in OpenClaw appears in Cronsole with its schedule, status and last
      run, `run` / `enable` / `disable` round-trip, and the observer/controller `access` is declared.
      Sources: <https://docs.openclaw.ai/cli/cron>, <https://docs.openclaw.ai/automation/cron-jobs>,
      <https://docs.openclaw.ai/automation/cron-jobs/managing-jobs>.

- [ ] 🔒 Needs owner — **OpenAI Agents API automations — hosted controller** *(found by the Source
      Scout 2026-11-10)*. **What:** OpenAI's beta Agents API has an `automations` resource: a
      scheduled run of an agent session, created over REST. **Why it is a door:** the guide documents
      the whole verb set on `/v1/agents/automations` — `POST` create, `GET` list (filter by
      `session_id`), `GET /{id}`, update, `POST …/pause` and `…/resume`, `DELETE`, and
      `POST …/invocations` (run now, "a manual invocation"). The schedule is a **five-field cron plus a
      named IANA zone** (`UTC` allowed) or a one-time `run_at` Unix timestamp — Gemini's shape, so
      `shiftCronToUtc` applies as-is. Auth is `Authorization: Bearer $OPENAI_API_KEY` plus the header
      `OpenAI-Beta: agents=v1`. **Rank:** OpenAI's ChatGPT is #1 on both signals read: 79.4% of chatbot web
      traffic in Aug 2026 ([StatCounter](https://gs.statcounter.com/ai-chatbot-market-share/all/worldwide/))
      and 46.4% of monthly users at end of May 2026 (Sensor Tower, as reported by
      [Business Today](https://businesstoday.in/technology/artificial-intelligence/story/chatgpts-dominance-is-fading-new-data-shows-below-50-drops-in-market-share-537476-2026-06-17)).
      **Not what ChatGPT Tasks / Codex schedules are:** the page never mentions ChatGPT or Codex, so
      this reads only automations made through the Agents API; the 👀 Watching lines for those two stay.
      **Size:** about Gemini-sized (same CRUD + cron/zone + run-now shape, no OAuth). **Open
      questions:** (1) the guide's invocation `status` is `queued` | `completed` and says a completed
      delivery is not a completed agent run — outcomes are read from the session's events, so is health
      `unknown` (Vercel's case) or scored from the session? (2) no list-invocations call was seen on
      the page read; (3) it is `beta` behind a header, so `unsupportedVerbs` and the descriptor need a
      re-check at build time; (4) an API key is account-wide: can a read-only observer key be used
      (not documented)? **Done when:** an automation created via the API appears in Cronsole with its
      cron/zone, `pause`/`resume`/`run`/`delete` round-trip, `access` is declared, and its page on the docs site
      (`registry-site/docs/<source>.html`, listed in `sources.html`) is written (**🎯 Best for**, **🧰 Capabilities at a glance**,
      **🚫 When to use something else**). *Best-for first draft:* a daily digest agent
      (`0 13 * * *` UTC, the guide's own periodic example), a one-off reminder run (`type: "once"`),
      and a paused-until-needed maintenance agent fired by *Run now*.
      Source: <https://developers.openai.com/api/docs/guides/agents-api/sessions/automations>.

- [ ] 🔒 Needs owner — **Devin Automations — read-only observer** *(found by the Source Scout
      2026-11-24)*. **What:** Devin (Cognition) runs recurring agent sessions from *Automations*, which
      replaced its Schedules feature in 2026. **Why it is a door:** the v3 API lists them —
      `GET /v3/organizations/{org_id}/automations` (plus get, create, `PATCH`, `DELETE`), bearer token
      from a service user (`cog_…`) or personal access token, and the release notes say **reads need
      `ViewOrgAutomations` and writes `ManageOrgAutomations`**, so a read-only key is documented. The
      response carries `enabled`, `next_run_at` and `last_invocation` (`fired_at`, `status`:
      `succeeded` | `failed` | `skipped`), so it **reports an outcome** (the latest one only; no
      list-invocations call was found). **Not cron:** a `schedule:recurring` trigger is an iCalendar
      `RRULE` evaluated in UTC, so a rule with no 5-field form (`INTERVAL`, `BYSETPOS`, multiple
      `BYDAY` with a time) is `null` **with its reason**, never a guessed cron. No pause or run-now
      endpoint was found (`enabled` on `PATCH` is likely the pause, unread), so ship as an observer.
      **Rank:** outside any traffic ranking (a developer product); queued because it is a documented,
      read-scoped list API on a coding agent, which is rarer than it should be. **Size:** about
      Vercel-sized plus an RRULE reader. **Open questions:** (1) Automations must be enabled per
      organization, so what does a disabled org return? (2) the older `/schedules` list still serves
      unmigrated orgs (deprecated 2026-09-10) — read both, or only Automations? (3) is `enabled` on
      `PATCH` a real pause, which would make it a controller? **Done when:** an automation made in
      Devin appears with its cron (or its refusal reason), enabled state and last outcome, `access` is
      declared, and its page on the docs site (`registry-site/docs/<source>.html`, listed in `sources.html`) is written (**🎯 Best for**, **🧰
      Capabilities at a glance**, **🚫 When to use something else**). *Best-for first draft:* a
      weekday-morning dependency-bump session (the create page's own example is
      `FREQ=WEEKLY;BYDAY=MO;BYHOUR=9;BYMINUTE=0`), a weekly flaky-test triage, and a nightly lint-fix
      pass. Sources: <https://docs.devin.ai/api-reference/v3/automations/organizations-automations.md>,
      <https://docs.devin.ai/api-reference/release-notes>.

- [ ] 🔒 Needs owner — **Grafana Assistant Automations — hosted controller** *(found by the Source
      Scout 2026-12-08)*. **What:** Grafana Cloud's AI Assistant runs saved prompts on a schedule
      ("automations"), per user or per tenant. **Why it is a door:** the HTTP API documents the whole
      verb set — `GET /automations` (filter by `status` active/paused/completed, sort by `lastRun`),
      `GET /automations/{id}`, `POST` create, `PUT` update, `DELETE`, and `POST /automations/{id}/run`.
      Auth is a Grafana **service account token**, with separate permissions per verb
      (`grafana-assistant-app.automations:read` / `:write`, `…user:create`, `…tenant:create`), so a
      read-only observer token is documented. The schedule is a **standard 5-field cron plus an IANA
      `scheduleTimezone`** (minimum interval 15 minutes) — Gemini's shape, so `shiftCronToUtc`
      applies. `GET /automations/{id}` returns `nextRunAt` and `lastRun` (`status` e.g. `completed` |
      `failed`, `chatId`), so it **reports outcomes** (latest run only; the transcript is
      `GET /chats/{chatId}/all-messages`). **Rank:** outside the AI-chatbot traffic rankings read
      this run (a vendor-embedded assistant); queued because it is a documented, fully scoped
      list/run API on a scheduled-AI feature, which most ranked tools lack. **Size:** about
      Gemini-sized. **Open questions:** (1) base URL is per stack and not shown on the page read
      (linked "HTTP API reference" page unread); (2) private user automations are invisible to other
      identities, and admins cannot run or delete them, so what a tenant-wide token sees depends on
      who created them; (3) is `enabled: false` on `PUT` a real pause (`status: paused` suggests so)?
      (4) no list-runs call found. **Done when:** an automation made in Grafana appears with its
      cron and zone, enabled state and last outcome, `run` / pause round-trip, `access` is declared,
      and its page on the docs site (`registry-site/docs/<source>.html`, listed in `sources.html`) is written (**🎯 Best for**, **🧰 Capabilities at
      a glance**, **🚫 When to use something else**). *Best-for first draft:* the page's own weekday
      SLO report (`0 9 * * 1-5` to Slack), a daily production health check, and a weekly report
      generation. Source:
      <https://grafana.com/docs/grafana-cloud/platform/grafana-assistant/reference/http-apis/automations/>.

- [ ] 🔒 Needs owner — **Claude scheduled deployments (Managed Agents) — hosted controller** *(found by
      the Source Scout 2026-12-22)*. **What:** a deployment starts a Claude agent session on a cron,
      in the Claude API (beta header `managed-agents-2026-04-01`). Separate from the Claude Code
      scheduled tasks Cronsole already reads. **Why it is a door:** `GET`/`POST /v1/deployments`,
      `GET`/`POST /v1/deployments/{id}`, `POST …/run`, `…/pause`, `…/unpause`, `…/archive`, and run
      history at `GET /v1/deployment_runs?deployment_id=…` (`session_id` or `error`, with a
      `has_error` filter). The schedule is **cron plus an IANA `timezone`** (literal wall clock across
      DST), Gemini's shape, so `shiftCronToUtc` applies. Auth is `x-api-key`. **Rank:** claude.ai is #3
      on [Similarweb, November 2026](https://www.similarweb.com/top-websites/ai-chatbots-and-tools/), and 13.2% of generative AI web traffic
      ([as reported](https://officechai.com/ai/claude-takes-share-from-both-chatgpt-and-gemini-in-generative-ai-traffic-in-november-2026-similarweb-data/)).
      **Size:** about Gemini-sized. **Open questions:** (1) a run with a `session_id` only proves a
      session was created, so is health scored from the session's outcome or left `unknown`? (2) no
      read-only key was seen on the pages read; (3) it is beta. **Done when:** a deployment made
      through the API appears with its cron and zone, status and last run, `run` / `pause` / `unpause`
      round-trip, `access` is declared, and its page on the docs site
      (`registry-site/docs/<source>.html`, listed in `sources.html`) is written (**🎯 Best for**,
      **🧰 Capabilities at a glance**, **🚫 When to use something else**). *Best-for first draft:* the page's own weekly
      compliance scan (`0 20 * * 5`, `America/New_York`). Sources:
      <https://platform.claude.com/docs/en/managed-agents/scheduled-deployments>,
      <https://platform.claude.com/docs/en/api/beta/deployments>.

- [ ] 🔒 Needs owner — **Perplexity Monitors — hosted controller** *(found by the Source Scout
      2026-12-22)*. **What:** the Monitor API runs a web search, a page-change check or an Agent API
      task on a schedule. It is the developer API, **not** the consumer Computer Automations, which
      stay on 👀 Watching. **Why it is a door:** `GET /v1/monitors`, get, create, `PATCH`, delete,
      pause, resume, run now, and `GET /v1/monitors/{id}/runs` with `status`
      `queued`|`running`|`succeeded`|`failed`|`skipped` and `trigger` `schedule`|`manual`, so it
      **reports outcomes**. Schedule is either **5-field cron plus zone** (UTC by default) or an
      `interval` of `1m`–`31d`; an interval with no exact cron is `null` **with its reason**. Auth is
      a Bearer API key. **Rank:** perplexity.ai is #9 on [Similarweb, November 2026](https://www.similarweb.com/top-websites/ai-chatbots-and-tools/). **Size:** about Gemini-sized. **Open
      questions:** (1) no read-only key was seen; (2) is run-now the real scheduled invocation for
      saved state (a manual run may consume the findings the next scheduled run would report)?
      **Done when:** a monitor appears with its schedule, status and last outcome, pause / resume /
      run round-trip, `access` is declared, and its page on the docs site
      (`registry-site/docs/<source>.html`, listed in `sources.html`) is written (**🎯 Best for**,
      **🧰 Capabilities at a glance**, **🚫 When to use something else**). *Best-for first draft:* a daily "latest stable
      Go release" agent monitor (`1d`), a weekly AI-news search (`1w`), a weekday `0 9 * * 1-5` page
      check. Sources: <https://docs.perplexity.ai/docs/monitors/overview>,
      <https://docs.perplexity.ai/api-reference/monitors-list-get>.

- [ ] 🔒 Needs owner — **GitHub Copilot automations — hosted controller** *(found by the Source Scout
      2026-12-22)*. **What:** Copilot cloud agent runs saved prompts hourly, daily or weekly.
      **Why it is a door:** a public-preview REST API lists them (`GET /agents/automations`,
      `GET /agents/repos/{owner}/{repo}/automations`), with get, create, `PATCH`, delete, run
      (`POST …/{id}/tasks`, `event: manual`) and `GET …/{id}/tasks` whose `state` includes
      `completed`, `failed` and `timed_out`. A fine-grained token with **"Agent tasks" read** is enough
      to observe. `schedules` are UTC (`cadence`, `hour_utc`, `day_of_week`, `minute_utc`), so daily
      and weekly convert exactly; **hourly has no documented minute** and is `null` with that reason.
      **Limits:** private or internal repositories only; paid Copilot plans. **Rank:** not on the
      chatbot traffic list (it lives inside GitHub); no usage figure read this run. **Size:** about
      GitHub Actions-sized, and it can reuse that source's tracked repositories. **Open questions:**
      (1) part of the GitHub source or its own? (2) its run is `manual`, not the interval trigger, so
      is *Run now* honest or refused as GitHub Actions' is? **Done when:** an automation appears with
      its cron (or refusal reason), enabled state and last task state, `access` is declared, and
      its page on the docs site
      (`registry-site/docs/<source>.html`, listed in `sources.html`) is written (**🎯 Best for**,
      **🧰 Capabilities at a glance**, **🚫 When to use something else**). *Best-for first draft:* a daily issue-triage prompt, a weekly dependency review.
      Sources: <https://docs.github.com/en/rest/agent-automations/agent-automations>,
      <https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/create-automations>.

- [ ] 🔒 Needs owner — **Hermes cron — controller over its loopback API** *(promoted from 👀 Watching
      by the Source Scout 2026-12-22)*. **What:** Hermes keeps scheduled jobs inside the harness.
      **Why it is a door:** its API server documents `GET`/`POST /api/jobs`, `GET`/`PATCH`/`DELETE
      /api/jobs/{id}` (the get returns last-run state), and `POST …/pause`, `…/resume`, `…/run`, on
      `127.0.0.1:8642` with a Bearer `API_SERVER_KEY`. Off until `API_SERVER_ENABLED=true`. Schedules
      are 5-field cron, `every 2h` intervals or one-shots, with a per-job IANA `timezone` (else the
      agent's). **Rank:** a local tool, outside any traffic ranking. **Size:** n8n-sized; a
      machine-local reader, the Windows-agent pattern (shares that question with OpenClaw above).
      **Open questions:** (1) the one key also drives chat and tools, and no read-only key is
      documented; (2) is the agent's default zone readable over the API? If not, the user declares
      it, as for n8n. **Done when:** a Hermes job appears with its schedule, status and last run,
      pause / resume / run round-trip, `access` is declared, and its page on the docs site
      (`registry-site/docs/<source>.html`, listed in `sources.html`) is written (**🎯 Best for**,
      **🧰 Capabilities at a glance**, **🚫 When to use something else**). *Best-for first draft:* the
      docs' own `every 2h` "Check server status" and a `0 9 * * 1-5` market-open brief. Sources:
      <https://hermes-agent.nousresearch.com/docs/user-guide/features/api-server>,
      <https://hermes-agent.nousresearch.com/docs/user-guide/features/cron>.

<a id="-watching--ai-tools-that-schedule-work-but-have-no-door-yet"></a>

#### 👀 Watching — AI tools that schedule work but have no door yet

- **Grok Automations / Grok Bot routines** (xAI; 1.8% of generative AI web traffic, November 2026)
  — schedules: routines on a schedule or an app event, created by asking a Bot; pause, resume, test.
  Missing: any documented list API; the routines page names none. Checked 2026-12-22,
  <https://docs.x.ai/grok-bot/skills-routines-and-automations.md>.
- **Kimi** (rank not in the top four of Business Today's June 2026 visit ranking; no global figure
  found) — schedules: daily, weekly, monthly or one-time prompts, cloud or in the Kimi Work desktop
  app. Missing: any API or CLI; the help page mentions neither. Checked 2026-12-22 (unchanged),
  <https://www.kimi.com/en/help/features/scheduled-tasks>.
- **Perplexity Computer Automations** (perplexity.ai #9, Similarweb November 2026) — schedules:
  recurring background work on a schedule or an app event, on the Automations dashboard. Missing: a
  documented API for these (the developer Monitor API is queued above and is a different thing).
  Checked 2026-12-22,
  <https://www.perplexity.ai/help-center/en/articles/11521526-perplexity-tasks>.
- **Manus** (no rank found this run) — schedules: recurring or one-off tasks in natural language,
  plus event triggers, under Automations. Missing: any API or CLI. Checked 2026-12-22 (the
  [API docs index](https://open.manus.ai/docs/llms.txt) lists no schedules endpoint),
  <https://manus.im/docs/automations>.
- **Cursor Automations** (no rank found this run) — schedules: preset or cron-expression triggers,
  plus Slack / PR / webhook triggers. Missing: a documented list API (the docs page read names
  none). 2026-10-27: the page names an "API or Terraform provider" that creates automations but
  documents no list or read call; webhook triggers only start runs. Still true 2026-11-10 (a forum
  request says scheduled agents are not addressable from API/MCP). Checked 2026-12-22 (the page
  now redirects to *Grok Build Automations* on docs.grok.com; cron triggers, still no list API),
  <https://cursor.com/docs/cloud-agent/automations>.
- **Codex scheduled tasks** (inside ChatGPT, rank 1 by traffic) — schedules: UI controls or an RFC
  5545 `RRULE`; event triggers from Gmail, Slack and GitHub. Missing: any list API or CLI — the docs
  say the CLI and IDE extension have no management interface. Checked 2026-12-22.
  Note OpenAI's separate Agents API *does* list automations (see the queued item above) but
  covers only automations made through that API, not these. <https://learn.chatgpt.com/docs/automations?surface=app>.
- **Jules** (Google; no rank found) — schedules: recurring Scheduled Tasks managed from a Scheduled
  tab in the dashboard. Missing: a schedules resource — the v1alpha reference lists only sources,
  sessions and activities. Moved here from the quick-links-only line under Open decisions so it is dated and
  re-checked. Checked 2026-12-22, <https://jules.google/docs/scheduled-tasks/>,
  <https://jules.google/docs/api/reference/>.
- **Microsoft Copilot Cowork** (no rank found this run) — schedules: natural-language scheduled
  prompts and event-driven tasks in a Scheduled view (edit, pause, resume, delete); preview. Missing:
  any list API found. Checked 2026-12-22,
  <https://support.microsoft.com/microsoft-365-copilot/cowork-manage-tasks-schedule-prompts>.
- **DeepSeek** — no first-party scheduled-task feature found for its chat app (only third-party
  extensions). Not watched as a source; a DeepSeek harness whose jobs are Task Scheduler tasks is
  already covered by Windows. chat.deepseek.com is #4
  (Similarweb, November 2026). Checked 2026-12-22.
- **Muse** (Meta; muse.ai #10, Similarweb November 2026) — schedules: reminders and recurring tasks
  such as daily check-ins or weekly summaries, listed under *Upcoming*. Missing: any documented API.
  Checked 2026-12-22, <https://muse.ai/>,
  <https://www.meta.com/help/superintelligence/1484325780075655/>.
- **Mistral Vibe** (formerly Le Chat; no rank found) — schedules: once, daily, weekly and other
  recurring prompts on a *Scheduled* page (public preview). Missing: an API for these prompts.
  Mistral's separate *Workflows* schedules do have one (`GET /v1/workflows/schedules`), for code
  workflows rather than these prompts. Checked 2026-12-22,
  <https://docs.mistral.ai/llms/vibe/work/web/scheduled-tasks/llms.txt>.

---

<a id="-p3--expansion"></a>

### 🟢 P3 — Expansion

> **Launch posture (decided 2026-07-13): Cronsole ships and stays local-first.** Cloud/SaaS hosting
> is not a launch requirement. Remote access to your own instance is the final, optional
> enhancement; go-live does not depend on it.

Shipped P3 work is in [Part II](#completed--p3-expansion).

- [ ] **Guided repair verbs, on top of System diagnostics** *(logged 2026-08-17; deliberately
      sequenced after the read-only panel, which shipped)*. The diagnostics panel answers *what is
      wrong*; this is the *fix it* half. It stayed out of that change on purpose — three of the four
      agent-health entries in the troubleshooting log were the readout lying, so a repair button
      would have acted on a diagnosis nothing could yet check. Constraints, all established by the
      panel:
      - **A repair reports what it *observed afterwards*, never what it *did*.** "Spawned a
        process → Fixed!" is `success` without `ran`
        ([#59](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#59))
        in the one place a false green is most expensive. Every verb re-runs the check that prompted
        it and reports the **new** state.
      - **A fixed, named list — never a parameterized one.** The moment a repair takes a command,
        Cronsole has an elevated arbitrary-action primitive reachable from a browser, which is what
        "the agent gets no file-write verb" refuses. Candidates: republish the agent, restart the
        agent, re-register the `\Cronsole-Stack\` tasks.
      - **Not in the template registry.** Repairs are about Cronsole itself and must be
        version-locked to it; a managed template row can be pruned by `catalogSync` — the catalog
        could delete the thing that fixes the catalog.
      - **The genuinely useful half is outside the stack and already exists**: `\Cronsole-Stack\`
        survives the backend, Postgres and Docker all being down, because Windows Task Scheduler
        runs it. Productising *that* belongs with **Installer packages** below. Note the standing
        decision that those tasks are **not tracked** in the dashboard — disabling `CronsoleAgent`
        from the dashboard is also what breaks the dashboard's ability to re-enable it.

- [x] ~~**Installer packages (agent only)**~~ — **cancelled 2026-09-11.** The PowerShell setup
      script is not a placeholder for an MSI; it **is** the install. `setup-agent-startup.ps1` runs
      from a clone the user already has, builds on the machine that will run it, and registers the
      task — which is what the MSI was going to do, minus a certificate.

- [x] ~~**Ship the whole application as a Windows installer (`.exe`)**~~ — **cancelled 2026-09-11.**
      Three of its four jobs existed only to reproduce what Docker Compose already does: bundling
      Postgres, dropping Redis, and shipping the Node runtime. The fourth — `vite build` served
      same-origin by Express — is worth doing on its own merits and is **not** cancelled; it lives
      with the [proxy work](#-p3--expansion), where single-origin is already the rule.

      The strongest argument for it was that a stranger should not need Docker. That is real, and it
      is the cost being accepted: see *Distribution* under [Open decisions](#open-decisions).

- [ ] **Split the files that have become fault lines** *(re-counted 2026-08-12; every one grew, and
      one was missing from the list)*: `DashboardScreen.tsx` (1,251), `routes/tasks.ts` (1,182),
      `mcp-server/src/tools.ts` (1,140), **`routes/tools.ts` (1,130 — newly listed)**,
      `TemplatesScreen.tsx` (794), `AgentService.cs` (782), `TaskModal.tsx` (757).
      **Still not a refactor sprint** — split along the named seams only when next touching that
      area. Seams: dashboard filters/saved views · dashboard bulk actions · dashboard view
      renderers · task mutation vs. sync/discovery routes · tools backup/restore routes · MCP task
      vs. template vs. diagnostic tools.

- [ ] Partly shipped: **Template gallery site** — parts 1, 2, 4 and 5 shipped *(2026-07-14 → 2026-07-28)*.
      **Left: part 3**, the one-click "Add to my Cronsole" deep-link / protocol handoff. Download
      and Copy JSON use the shipped Import path today.
  - [x] **The gallery lists other catalogs** *(2026-11-10)*. `EXTERNAL_SOURCES` in
        `registry-site/index.html` names Registry v1 artifacts another repo publishes; the page reads
        each live from its own host, beside Cronsole's. First entry: `ai-automation-recipes`, whose
        Homepage workflow serves its `registry/` at `/registry/` and whose recipe READMEs link
        straight to `#/t/<id>` and `#/collection/<pack>`. An external template is never *Built-in*
        (`core` forced false), Cronsole's own catalog wins an id collision, and a catalog that fails
        to load is named on the page instead of vanishing. Nothing reaches `registry/`, `bundled.ts`
        or `catalogSync`: these are import-only, so the app needs no second registry source.

- [ ] Partly shipped: **Remote access (self-hosted) — the final, optional enhancement.** Reach your **own** local
      instance from other devices (the code-server model) via Tailscale or Cloudflare Tunnel +
      Access. **The tooling shipped 2026-08-15 → 2026-08-17**; what remains is polish, not plumbing.
  - [ ] **PWA manifest + icons** so the dashboard installs to a phone home screen — the last piece
        of the "trigger from your phone in under 30 seconds" goal.
  - [x] **Phone shortcuts — run-only tokens for one task** *(2026-10-05)*. A home-screen icon
        (iOS Shortcuts, Android HTTP Shortcuts) that runs one task. The shortcut holds a credential
        on a device that can be lost, so it is an `ApiToken` **scoped to `POST /api/tasks/:id/run`
        and nothing else** (`ApiToken.runTaskId`), refused by `checkToken` everywhere else —
        including the live-update socket and the token routes, so it cannot mint a broader one.
        Issued from the task's **Phone shortcut** button (password required, revocable in Settings).
        Rejected alternatives: a full API token in the shortcut (whole-account blast radius); a GET
        capability URL (link previews and prefetchers would run it); the PWA manifest's `shortcuts`
        (static, Android-only); a native widget app (a second codebase for what Shortcuts does).
        Guide: [Phone Shortcuts](https://cronsole.ai-automation-tools.dev/docs/phone-shortcuts.html).
  - [ ] **Auth hardening for an internet-facing gate** *(deliberately deferred 2026-08-15 — the
        network gate does this job today)*: there is no password reset, so forgetting the one
        password while travelling is only fixable at the keyboard; and the 24h JWT lives in
        `localStorage` on a phone that can be lost, with no refresh flow. Both are acceptable behind
        Tailscale or Access, and are the first things to revisit if the gate is ever relaxed.

---

<a id="modern-web-2026-11-16"></a>

### 🧹 Modern web platform (modern-web-guidance scan 2026-11-16)

Verified hits from `modern-web-guidance legacy-scan`, false positives dropped. Out of scope here:
`registry-site/source-data-flow.html`, which is generated by archify (fix it upstream, not in the
output), and the backend's copy-then-sort and the frontend's `Promise.withResolvers` hit, which
their TypeScript `lib` targets (ES2022, ES2023) don't type yet.

- [ ] **Enter in an inline rename field does not commit mid-IME-composition**. The collection
      rename (`ManageCollectionsModal.tsx`), the task-card category edit (`TaskCard.tsx`) and the
      "Name this view" field (`ViewBar.tsx`) act on `e.key === 'Enter'` in `onKeyDown`, so a
      Japanese, Chinese or Korean user who presses Enter to pick a candidate saves half a word.
      Done: each handler returns early on `e.nativeEvent.isComposing` (or `keyCode === 229`) —
      proof: `npx -y modern-web-guidance@latest legacy-scan . --guide ime-safe-enter-submit` reports 0.
- [ ] **The theme switch keeps `<meta name="color-scheme">` in sync** in the dashboard
      (`frontend/index.html`, `frontend/public/theme-boot.js`, `frontend/src/hooks/useTheme.ts`) and on the
      homepage (`registry-site/index.html`, `applyTheme`). Both set CSS `color-scheme` per theme
      class but neither page has the meta, so the canvas and native UI run on the browser default
      until the stylesheet applies. Done: the meta exists and the boot script and toggle set it to
      the resolved scheme (`light dark` for "system") — proof:
      `npx -y modern-web-guidance@latest legacy-scan frontend --guide dark-mode-toggle` and
      `... legacy-scan registry-site/index.html --guide dark-mode-toggle` both report 0.
- [ ] **Startup errors that wrap a caught error keep it as `cause`**. `JWT_EXPIRES_IN` validation
      (`backend/src/auth/auth.ts`) and the generated-secrets write (`backend/src/config/secrets.ts`)
      flatten the original into the message and lose its stack. Done: same message, plus
      `{ cause: err }` — proof: `npx -y modern-web-guidance@latest legacy-scan backend/src/auth/auth.ts --guide js`
      and the same for `backend/src/config/secrets.ts` report 0.
- [ ] **Homepage modal closes with `replaceChildren()`** instead of `innerHTML = ""`
      (`registry-site/index.html`, `closeModal`) — proof:
      `npx -y modern-web-guidance@latest legacy-scan registry-site/index.html --guide js` reports 0.
- [ ] **Frontend sorts without copying first**: `toSorted()` replaces `[...x].sort()` in
      `RestoreTool.tsx` (2), `DashboardScreen.tsx`, `TemplatesScreen.tsx` and
      `utils/taskFilters.ts` (2) — proof: `npx -y modern-web-guidance@latest legacy-scan frontend/src --guide js`
      reports only the `ConfirmProvider.tsx` `Promise.withResolvers` hit, which stays.
- [ ] `small` **Card hover borders declare the standard `mask`** next to `-webkit-mask` on
      `.spot::before`, `.tcard::before` and `.ccard::before` (`registry-site/index.html`), so the
      ring doesn't depend on the prefixed alias — proof:
      `npx -y modern-web-guidance@latest legacy-scan registry-site/index.html --guide complex-shapes` reports 0.
- [ ] `small` **Homepage scrollbars use standard `scrollbar-width`/`scrollbar-color`** with
      `::-webkit-scrollbar` only inside an `@supports not (scrollbar-color: auto)` fallback
      (`registry-site/index.html`) — proof:
      `npx -y modern-web-guidance@latest legacy-scan registry-site/index.html --guide customize-scrollbar-color-and-thickness` reports 0.

---

<a id="post-launch"></a>

### 🛠️ Post-launch

The go-public checklist is **done** — [the repo went public on 2026-09-13](#completed--go-public),
and the whole of it, item by item, is preserved in Part II. What follows is what outlived it: real
work, none of it a gate on anybody using Cronsole.

- [ ] **Rename "Claude routines" in the app's own markup to "Claude Code scheduled tasks"** (vendor rename, 2026-11-06). `frontend/index.html:8` still says "Claude routines" in the page meta description. Done when that line, every other in-app string or test that carries the old wording (`git grep -i "claude routines" frontend/`), the homepage copy and the in-app doc links all use the new name, and the docs sweep's old-name check no longer lists `frontend/index.html`. Queued by the 2026-12-04 docs sweep; ids, route names and the `connect_claude_routine` tool keep their names.

- [x] **A click-through demo** *(2026-09-13)* —
      [`cronsole-demo.ai-automation-tools.dev`](https://cronsole-demo.ai-automation-tools.dev).
      This replaced the GIF item rather than deferring it: a visitor can open the real dashboard and
      **use** it — filter, switch views, open the calendar, read the rail — which no recording does.

      It is the real bundle, not a mock-up. `vite build --mode demo` swaps the axios adapter for one
      answering from fixtures compiled in (`frontend/src/demo/`), so there is no backend, no database,
      no agent and no credential anywhere on that page. **Writes refuse with `409`, deliberately not
      `403`** — the response interceptor treats 401/403 on a non-auth route as a dead session and
      would have logged the visitor out of a demo that has no login.

      **The fixtures are in the demo bundle and must stay out of every other one.** That is a fold on
      `import.meta.env.MODE`, verified both ways before shipping and asserted in `publish-demo.yml`,
      because a fold that silently stops folding is this repo's most frequent bug shape. Task content
      is invented; **platform descriptors are the real ones**, since they are product metadata
      identical on every install and a demo that misrepresented capability support would be worse than
      no demo.

- [ ] **Richer copy for the front door.** What is left of the old GIF item.
- [ ] **Structured logs**, narrowed to their real audience: the user debugging their own install
      and pasting the result into an issue. *(The rest of the old "production operations" item was
      cancelled or dissolved — see [Operations](#completed--go-public) in Part II for why an
      error-tracking service is the one thing this product must not ship.)*
- [ ] **Release notes generated from real commits** rather than written by hand. Low value until
      releases are frequent; the [versioning scheme](contributing/Versioning.md) and the first three
      tags are already in place.
- [x] **Move the front door to `ai-automation-tools.dev`** — the org's own domain, and D4 of the org
      migration. **Live 2026-09-13**: [`cronsole.ai-automation-tools.dev`](https://cronsole.ai-automation-tools.dev)
      and [`cronsole-demo.ai-automation-tools.dev`](https://cronsole-demo.ai-automation-tools.dev),
      both HTTPS-enforced, both publishing from the app repo on merge.

      **The front door's custom domain silently did not stick the first time.** A toggle of the Pages
      `cname` reported success and left it `null`, so the site served without its domain while
      holding the *apex* certificate — visible only in the API, since the demo beside it was already
      answering `200`. Re-applied and verified rather than assumed. The same class of thing as every
      other published-surface bug here: the success report was not the success.

      **The registry path does not move and never will** — `mikesailab.com/cronsole-registry/` is
      read at runtime by installed copies, GitHub does not redirect renamed Pages paths, and moving
      it is a silent outage on somebody else's machine. That the *human* host can move while the
      *machine* path is frozen is exactly what the two-link rule was built for, and this is the first
      time it has paid out. *(Superseded 2026-10-23: the registry did move once more, to
      `cronsole.ai-automation-tools.dev`, with the old path kept up as a frozen snapshot so no
      install 404s. See the next item.)*

      **The old host stays live.** GitHub Pages cannot issue a 308, so the `edge-spectrum` precedent
      (a path-preserving redirect on Vercel) does not transfer — `cronsole.mikesailab.com` keeps
      serving the same page rather than redirecting to the new one.

      **Left:** the DNS records, then repointing the 13 published references in one sweep. They are
      deliberately *not* repointed yet: the new host does not resolve until DNS lands, and a link to
      an NXDOMAIN is worse than a stale link to a host that still works.

      **Deploy keys were disabled org-wide**, which blocked both publish jobs; the policy was turned
      on and both now authenticate. They still **skip with a notice** when their secret is absent
      rather than failing, unlike the two established jobs — a job that reddens every unrelated merge
      teaches people to ignore a red X.

      **`check-frontdoor-published.mjs` checks three hosts now.** The old `cronsole.mikesailab.com`
      stays in the list on purpose: it keeps *serving* rather than redirecting, because GitHub Pages
      cannot issue a 308, so it can go stale exactly like the others and nobody would notice.
      *(Superseded 2026-10-23 — see the next item.)*

- [x] **Retire the personal front door `cronsole.mikesailab.com`** — done 2026-10-23: Mike's
      decision. `cronsole.ai-automation-tools.dev` is the only front door; `michaelschecht/cronsole-site`
      becomes a redirect page (done in that repo, not here). `publish-frontdoor.yml` lost its personal
      job and its org job now **fails** on a missing key or CNAME instead of skipping; the drift check
      and `publish-frontdoor.ps1` target the org host only. The registry path is unchanged — one page,
      two hosts. *(Registry path superseded the same day — see the next item.)*

- [x] **Move the template registry onto the org front door** *(2026-10-23, Mike's decision; done
      2026-10-23 in #351: `index.json` returns 200 at the new base, and the first publish after it,
      #346, served all 125 templates with sha256s matching `main`. `michaelschecht/cronsole-registry`
      is archived. Still open: deleting the unused `REGISTRY_DEPLOY_KEY` and `SITE_DEPLOY_KEY`
      secrets, Mike's call)* —
      `ai-automation-tools/cronsole-site` serves `index.json` + `templates/` + `packs/` beside the
      gallery, and `https://cronsole.ai-automation-tools.dev/` is the new frozen registry base.
      `publish-registry.yml` publishes registry + page in one job with `SITE_ORG_DEPLOY_KEY`;
      `publish-frontdoor.yml` / `publish-frontdoor.ps1` are gone; every reference repointed.
      *Implemented in the PR of 2026-10-23; tick when it merges and the new host is verified
      (`index.json` returns 200, Registry drift and Front door drift green).* After that, outside
      this repo: archive `michaelschecht/cronsole-registry` (Pages stays up as a frozen snapshot)
      and delete the unused `REGISTRY_DEPLOY_KEY` secret.

- [ ] **Multi-user / hosted account system** *(deferred — explicitly not a local-first launch
      requirement)*: password reset (needs email infra), open registration as a *designed*
      invite/approval flow, JWT refresh tokens, per-user agent pairing, account management and
      roles.

---

<a id="open-decisions"></a>

### Open decisions

- [x] **Installed-app database: bundled Postgres vs. SQLite** *(opened 2026-07-28, **dissolved
      2026-09-11**)* — it "blocked the whole-stack installer and only that", and there is no
      whole-stack installer. Docker Compose already brings Postgres, and a clone install points at
      one the user runs. Nothing chose SQLite; **the question stopped being asked**, which is a
      different and better outcome than answering it. `Template.tags String[]` stays Postgres-only
      and the integration suite stays unforked.

- [ ] **Distribution: source-only, and what it costs** *(decided 2026-09-11 — recorded here because
      the cost is real and someone will reopen it)*. Cronsole ships as a **clone or a Docker stack**.
      No signed installer, no certificate, no prebuilt binary.

      **What it buys:** the certificate disappears (weeks of identity verification and a renewal
      treadmill), SmartScreen never appears because locally-built binaries carry no
      Mark-of-the-Web, the update channel becomes `git pull`, and there is no signed artifact whose
      provenance has to be defended. For a **local-first, single-user** tool whose whole claim is
      that it runs on your machine and reports the truth, *"read the source you are running"* is a
      stronger answer than a signature — and it is the answer this project can actually keep.

      **What it costs, stated plainly:** the audience is now people who have git, Docker (or Node +
      Postgres + the .NET SDK), and will run PowerShell as Administrator. That is a developer
      audience. A non-technical user cannot install Cronsole, and **that is a choice, not a gap** —
      [`STATUS.md`](STATUS.md) must say so in those words, because "no installer yet" reads as
      unfinished and invites someone to finish it.

      **Reopen it if** a real non-developer asks for it, or the project grows a second maintainer
      who wants to distribute binaries. Reopening means the certificate comes back — there is no
      half-measure, because the MOTW rule above has no exceptions.
- [ ] **Agent transport** — WebSocket only, or hybrid with long-polling for restricted networks?
- [ ] **Template registry — static vs. dynamic at launch** — a static JSON registry is leading;
      earn a DB-backed API + admin/submission UI later. *(Format is already decided: target-agnostic
      JSON, compiled per target.)*

- [ ] **Staying quick-links-only — ChatGPT · Grok · Jules** *(re-checked live 2026-08-24)*: no public
      scheduled-task API exists for any of them. A connector would render a row of `unsupported` that
      says strictly less than the link already does. **Gemini left this line** — see the controller
      above — which is the argument for re-checking rather than for assuming:

      - **ChatGPT Tasks** — the *product* grew (a Scheduled page with edit / pause / resume landed
        June 2026), the API did not. OpenAI's own guidance is still to run your own cron, and Agent
        Builder is being wound down (gone 2026-11-30), so no path arrives from that direction either.
      - **Grok Automations** — shipped as a feature in 2026 with schedules and email triggers, and
        xAI publishes no automation API.
      - **Jules** — the closest to flipping, and the reason this line names a date. It has a public
        API (`jules.googleapis.com/v1alpha`, alpha) *and* Scheduled Tasks in the product, but the API
        exposes only sources / sessions / activities / plan-approval. **There is no schedules
        resource**, so the two halves exist and have not been joined. Worth a re-check, not a build.

      The habit this establishes: **re-check before each Sources pass, not once.** Gemini sat on
      this line for the whole of 2026 and shipped a full CRUD scheduler four weeks before anybody
      looked again.

- [ ] **Deferred — Kubernetes CronJobs · AWS EventBridge Scheduler · Azure Functions · Google Cloud
      Scheduler**: common in *teams*, rare for a solo developer, and each is its own auth surface,
      rate limit and mental model for exactly one source. The gate was "revisit once the observer
      pattern has proven itself", and GitHub Actions did that on 2026-08-23 — but the gate's
      *second* half stands: these are common in teams and rare for a solo developer, so they wait
      on the two cheap ones under Sources rather than on the pattern. Kept here rather than dropped so the
      omission stays a decision rather than an oversight.

- [ ] **The last unedited attribute — a question, not a task** *(reported 2026-08-12)*. Category,
      schedule, action/command, job spec and name are all editable now. A task's **`externalId`**
      is not, and probably should not be: it is the identity the row is keyed on and the address
      every signed agent command uses. For Windows it is the Task Scheduler path, so "editing" it
      means moving the task on the machine; for Claude it is the scheduled task id, which
      `edit_claude_routine` already re-points properly. **Is there a case for it that is not one of
      those two?**

- [ ] **Product bets — from "a better Task Scheduler UI" to "a local automation control plane"**
      *(directions, not scheduled work — each needs its own design pass first)*. ★ = recommended
      first. The shared constraint: this project's guardrail is reliability first, and every bet
      below is a feature that can be confidently wrong.
  - ★ Runbooks attached to tasks
  - ★ Task collections / playlists *(the first slice shipped 2026-08-16 as Collections)*
  - Task dependency graph *(manual edges only for v1; inference is a suggestion, never a fact)*
  - Watchdog tasks
  - Task definition versioning
  - Schedule conflict & load map
  - Intent labels & purpose-driven views
  - Failure triage assistant *(explain/assist only — autonomous repair is out)*
  - Approval gates *(the gate must be out-of-band, or an agent approves itself)*
  - Environment profile manager *(reports present/missing, never stores values)*
  - Calendar & quiet hours *(not cheap — deferral means rewriting triggers on the machine)*
  - Restore & migrate wizard
  - Automation inventory report

Resolved decisions are in [Part II](#completed--resolved-decisions).

---

<a id="strategy-guardrails"></a>

### Strategy guardrails

- **Reliability control plane, not universal scheduler** — two excellent connectors beat six half
  connectors. **Sharpened 2026-08-12, because the capability matrix changed what "half" means.**
  A partial connector used to *lie*: the UI implied verbs it could not perform. Every verb now reads
  **verified / declared / unsupported** against this machine, which makes a **read-only observer** a
  complete and honest product state rather than an unfinished controller. So the gate splits by what
  a connector can *do*, not by how much of the interface it fills:
  - **Controllers** (read *and* write — sync, run, enable/disable, create) still unlock only when
    sync reliability >95% and crash rate <2% hold. These can break someone's machine.
  - **Observers** (read-only; every mutating verb `unsupported`) are **not** gated. They cannot
    damage anything and cannot overclaim, and refusing to show a scheduled job because Cronsole
    cannot yet *control* it is the invisible-fence failure at product scale.

  The guardrail's real content was never "few connectors" — it was "never imply a capability you do
  not have." That is now enforced by the matrix instead of by scarcity.
- **No fake data in the UI** — an automation tool earns trust by telling the truth.
- **Dogfood** — migrate real Task Scheduler jobs onto Cronsole-created tasks; every friction point
  is roadmap input.

---

<a id="appendix--template--scheduler-catalog-backlog-reference"></a>

### Appendix — Template & scheduler catalog (backlog reference)

> The **content backlog** the template registry will hold. The abstract catalog can grow freely via
> the registry, but **execution targets unlock only when reliable** (the guardrail above). The
> concrete near-term commitment is the MVP starter set + the Windows compiler; everything below that
> is a prioritized reference, not committed scope.

<a id="core-model"></a>

#### Core model

Every automation is three interchangeable parts — **Trigger → Action → Execution Target** (e.g.
*every weekday 07:00 → run PowerShell script → Windows Task Scheduler*). Cronsole exposes one
consistent UI and compiles the abstract template to the chosen target's native config. Per-task
**execution settings**: identity, timeout, retries, concurrency, notifications, logging, governance.

<a id="mvp-starter-set-first-registry-templates"></a>

#### MVP starter set (first registry templates)

PowerShell Script · Bash Script · Python Script · Executable · Docker Container · REST API ·
Webhook · Folder Watch · File Archive · Database Backup · HTTP Health Check · Windows Service
Monitor · Linux Service Monitor · Certificate Check · Report Generator · GitHub Repo Health Check ·
Scheduled AI Prompt · AI Research Digest · AI Code Review · AI Multi-Agent Workflow.

<a id="mvp-execution-targets-compile-priority-order"></a>

#### MVP execution targets (compile priority order)

Windows Task Scheduler *(real today)* → Cron → systemd Timers → GitHub Actions → Kubernetes
CronJobs → AWS EventBridge Scheduler → Azure Functions → Google Cloud Scheduler → ChatGPT Tasks →
Claude Code Scheduled Tasks.

<a id="full-template-taxonomy-categories--templates"></a>

#### Full template taxonomy (categories → templates)

- **Script & command**: Run Program / PowerShell / CMD / Bash / Python / Node.js / Java / .NET / Docker Container / Remote SSH·WinRM.
- **Schedule shapes**: One-Time · Every-N-Min · Hourly · Daily · Weekdays · Weekly · Monthly · First/Last Weekday · Quarterly · Annual · Business Day · Random Window · Delayed · Maintenance Window · Sunrise/Sunset.
- **File automation**: Watch Folder · Copy · Move · Delete Old · Compress · Sync · Upload · Download · Rename · Process CSV/JSON/XML.
- **Backup & maintenance**: Database/File/Config Backup · Log Rotation · Temp Cleanup · DB Maintenance · Disk Cleanup · Certificate Check · Credential Rotation · Patch Prep · Restart Service · Scheduled Reboot · Restore Validation.
- **Monitoring**: HTTP Health · API Validation · TCP Port · DNS · SSL Cert · Process · Windows/Linux Service · Disk Space · CPU/Memory Threshold · DB Connectivity · Queue Depth · File Arrival · Job Watchdog.
- **API & integration**: REST GET/POST · Generic Webhook · GraphQL · OAuth API · Download API Data · API-to-API Transfer · Message Queue Publish · DB Query · Email/Calendar Trigger · SaaS Connector.
- **Developer / CI-CD**: Build · Unit/Integration Tests · Security Scan · Dependency Updates · Build/Push Container · Deploy · Rollback · Repo Sync · Release · Docs Build · DB Migration · Env Refresh · Nightly Build · Branch Cleanup · PR Watchdog.
- **Security / IAM**: Inactive/Orphan Account · Access Review · Expiring/Privileged Access · Group Snapshot · Unauthorized-Change Detection · Service-Account Validation · Secret Inventory · Identity Aggregation/Reconciliation · Joiner/Mover/Leaver · Failed-Provisioning Retry · Governance Reports · SIEM Export.
- **Reporting & notifications**: Generate/Email Report · Daily Digest · Weekly Summary · Slack · Teams · SMS · PagerDuty · ServiceNow · Jira · Approval Request · Escalation Workflow.
- **AI / LLM**: Scheduled Prompt · Research Briefing · News Digest · Document Summarizer · Email Triage · Meeting Prep/Follow-up · Repo/PR/Security Review · Log Analyzer · Report Generator · Data Classifier · Change Detector · Agent Watchdog · Remediation Agent · Multi-Agent Workflow · Human-Approval Workflow.

<a id="universal-trigger-types"></a>

#### Universal trigger types

- **Time**: One-Time · Interval · Cron · Calendar · Maintenance Window.
- **System**: Startup · Login · Logout · Shutdown · Idle · Resume · Windows Event · Process Start/Stop · Service Change.
- **File/Data**: File Created/Changed · Folder Changed · DB Event · Queue Message · Cloud Storage Upload.
- **Development**: Git Push · Pull Request · Issue Created · Release Published · Build Complete · Deployment Complete.
- **External**: Webhook · Email · Calendar Event · Monitoring Alert · IoT Event.
- **Conditional**: Price Threshold · Website Changed · Certificate Expiring · Missing File · Previous-Task Success/Failure · Human Approval.

<a id="scheduler-adapter-backlog-execution-targets"></a>

#### Scheduler adapter backlog (execution targets)

- **Operating systems**: Windows Task Scheduler · PowerShell Scheduled Jobs · Windows Services · SQL Server Agent · Cron · Anacron · systemd Timers · launchd · BSD periodic · at.
- **CI/CD**: GitHub Actions · GitLab CI · Jenkins · Azure DevOps · CircleCI · TeamCity · Buildkite · Tekton · Argo Workflows.
- **Containers**: Kubernetes CronJobs · Docker · Nomad · OpenShift · ECS Scheduled Tasks · Azure Container Jobs · Cloud Run Jobs.
- **Cloud** — *AWS*: EventBridge Scheduler · Lambda · Step Functions · Systems Manager · Batch. *Azure*: Functions · Logic Apps · Automation · Data Factory · Power Automate. *Google*: Cloud Scheduler · Workflows · Cloud Functions · Composer.
- **Workflow engines**: Airflow · Prefect · Dagster · Temporal · Kestra · Luigi · n8n · Node-RED · Windmill · Activepieces.
- **Business automation**: Zapier · Make · Workato · Tray.io · IFTTT · MuleSoft · Boomi · ServiceNow Flow.
- **Database**: SQL Server Agent · pg_cron · pgAgent · Oracle DBMS Scheduler · MySQL Event Scheduler · Snowflake Tasks · MongoDB Atlas Triggers.
- **AI platforms**: ChatGPT Tasks · Claude Code Routines · Claude Scheduled Tasks · Claude Hooks · LangGraph · CrewAI · AutoGen · Semantic Kernel · GitHub Copilot Agents · Azure AI Foundry · Vertex AI Agents · Amazon Bedrock Agents · Custom MCP Agents.

---

<p align="center">
  <a href="README.md">← Docs home</a> ·
  <a href="CHANGELOG.md">Changelog →</a>
</p>
