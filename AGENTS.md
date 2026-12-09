# Cronsole

> Agent instructions for **Cronsole** — a single pane of glass for scheduled tasks across Windows
> Task Scheduler, Cronsole-native jobs, and Claude Code scheduled tasks. This file is canonical for every
> coding agent (Codex, opencode, Antigravity, Claude Code); what is specific to Claude Code (slash
> commands, the project-local `.claude/`) is under [*Claude Code only*](#claude-code-only) at the end.
> Overrides any parent-workspace or user-scope `AGENTS.md` / `CLAUDE.md` where they conflict.

**Repo:** [`github.com/ai-automation-tools/cronsole`](https://github.com/ai-automation-tools/cronsole) ·
**Working branch:** `mike_desktop` · **Deploy branch:** `main`
**Local path:** wherever you cloned it — **move it only via
[`scripts/startup-task/Migrate-RepoFolder.ps1`](scripts/startup-task/Migrate-RepoFolder.ps1)**. Three
things hold it by absolute path (the `\Cronsole-Stack\` launcher tasks, the published agent, the
`.claude\skills\cronsole` junction) and all three fail *silently* when it moves by hand.
**Hosting:** local-first by design — no hosted instance. Remote access to your own instance is an
optional P3 item ([Remote Access Guide](https://cronsole.ai-automation-tools.dev/docs/remote-access.html)).

**Where things live**

| For… | Read |
|---|---|
| The plan — shipped, open, prioritized P0→P3 | [`docs/ROADMAP.md`](docs/ROADMAP.md) |
| **Why** any invariant below exists — the full arguments, failures and wrong turns | [`docs/DESIGN_NOTES.md`](docs/DESIGN_NOTES.md) |
| Symptom → cause → fix for things we've hit | [`docs/troubleshooting/README.md`](docs/troubleshooting/README.md) |
| User-visible change log | [`docs/CHANGELOG.md`](docs/CHANGELOG.md) |
| Working on the codebase as an agent | the `cronsole` skill → [`skills/cronsole/`](skills/README.md) |

> Counts (templates, packs, tasks, MCP tools) go stale on every change. Read `registry/index.json`
> and `mcp-server/src/tools.ts` rather than trusting a number written in prose.

> **The section numbers below are deliberately non-contiguous.** Docs, the skill, the troubleshooting
> log and `/sync-surfaces` cite **§8a**, **§9**, **§10** and **§11a** by number, so those numbers were
> kept when this file was condensed. Gaps are the removed sections, not a mistake. **§8a** (the
> project-local `.claude/`) is Claude-only and lives under [*Claude Code only*](#claude-code-only) at the end.

---

## 2. Status

Phases 0–6 are complete and archived; work is roadmap-driven. **P0 security** and **P1 correctness**
are complete; **P2 product value** is rolling and **P3 expansion** is underway (MCP server, remote
access, registry). Functional MVP: real-time agent↔backend sync, selective import, a two-tier hosted
template catalog with an Apply modal, and a shipped MCP server.

**Platforms:** Windows Task Scheduler (functional) · Cronsole-native jobs (functional) · Claude Code
scheduled tasks (formerly routines; two modes — see Connectors) · Gemini API Triggers (the **first hosted controller**;
`v1beta` preview) · n8n (a **controller** whose one write verb is *Run now*, through n8n's MCP
server; reports run outcomes) · GitHub Actions and Vercel Cron (**read-only observers**) ·
ChatGPT / Grok / Jules / Open Claw / Hermes = quick links only.

---

## 3. Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript + Vite + Tailwind (dark default) |
| Server state | TanStack Query |
| Backend | Node.js + Express (TypeScript) |
| Database | PostgreSQL 16 + Prisma |
| Real-time | Socket.io server + WebSocket client in the agent |
| Windows agent | .NET 10 (C#) + `Microsoft.Win32.TaskScheduler` |
| Auth | JWT in two kinds: a 24h **browser session** (no refresh, no `jti`, not individually revocable; a password change ends every one issued before it, via `User.passwordChangedAt`) and a named, revocable **API token** (`ApiToken`, `/api/auth/tokens`, 30/60/90 days or never). `checkToken` is one definition shared by REST middleware and the Socket.IO handshake, fails closed on DB error, and **resolves the identity from the `User` row rather than from the claims**. |
| Hosting | Docker Compose (dev). **No prod hosting — local-first.** Secrets live in the user's own `.env`. |
| MCP server | Node.js stdio wrapper over the REST API (`mcp-server/`) |

> Pin base images; never `:latest`.

---

## 4. Repo layout

```
cronsole/
├── docs/            # ROADMAP · CHANGELOG · DESIGN_NOTES · troubleshooting · install/setup/
│                    #   testing/ · adr/ · reports/   (the user guides are on the docs site: §11b)
│                    #   archive/ + local/ are LOCAL-ONLY (gitignored, NOT backed up)
├── registry/        # generated template registry artifact — never hand-edit
├── registry-site/   # Cronsole's homepage + template gallery (index.html) and docs/ (the user guides, one HTML page each), published with the registry to cronsole.ai-automation-tools.dev
├── proxy/           # opt-in single-origin reverse proxy (Caddyfile); nothing runs by default
├── prompts/         # copy-paste prompts for driving Cronsole: mcp-server/ · skills/ · rest-api/
├── backend/src/     # catalog/ · connectors/ · routes/ · services/ · ws/ · auth/ · tools/
├── backend/tests/   # integration/ (real Postgres); unit tests sit beside the code in __tests__/
├── frontend/src/    # components/ (ui/ = Modal primitive) · screens/ · hooks/ · utils/ · data/
├── agent/           # Cronsole.Agent/ (flat) · Cronsole.Agent.Tests/ · test-server/ · publish/
├── mcp-server/src/  # index.ts · client.ts · tools.ts · __tests__/  (thin wrapper, owns no logic)
├── skills/cronsole/ # TRACKED source of truth for the skill — always edit HERE, never via the junction
└── docker-compose.yml
```

**Three things run stale** and cause most "impossible" behavior: the backend (a **host** Node
process under the default `cronsole.ps1` stack, restarted by the elevated `CronsoleRestart` task;
a container only under the opt-in `--profile docker`), the
published agent (`agent/publish/`), and `mcp-server/dist/`. A fourth — `frontend/dist/` — only while
the `proxy` profile is running. `cronsole up` starts the proxy and never rebuilds it, so the proxied
page can be a complete, working dashboard from another day while `:7373` is current
(`node scripts/check-dist-fresh.mjs`, which omits itself when the proxy is down). Its keeper is the
**optional hourly `\Cronsole-Stack\CronsoleRebuild`** (`cronsole rebuild`, since 2026-11-09), so on a
machine without it there is still none, and on one with it the phone can lag a change by an hour. **The fifth is the database schema**, and it is the one the repo cannot see at all: an
unapplied migration makes a whole feature 500 with a bare *"Internal server error"* on **every** route
including reads, while `schema.prisma`, the generated client and the whole test suite hold the new
value — only the DB does not, so nothing reddens
(`node scripts/check-migrations-applied.mjs`,
[#81](docs/troubleshooting/README.md#81-a-brand-new-source-returns-internal-server-error-the-moment-you-open-it)).
A machine that ran **`cronsole mode built`** (marker `.cronsole-built`) runs `node dist/index.js` and
`vite preview` instead of the dev servers: there the backend does **not** hot-reload, `backend/dist`
is one more thing that runs stale, and `cronsole status` says when source is newer than the build.
After a pull, **`cronsole update`** refreshes all five (`-NoRestart` to install and build only);
it rebuilds the agent only from an elevated prompt and otherwise prints the command.
Run **`/doctor`** before debugging your own code.

---

## 8. Skills, subagents, MCP

**Start with the `cronsole` skill** for work anywhere in this repo — mental model, invariants, traps,
routing. It routes rather than duplicates: when the skill and a doc disagree, **the doc wins, fix the
skill**.

**Skills:** `code-reviewer` (every non-trivial PR) · `frontend-design` / `ui-design-system` /
`mobile-design` · `api-architect` · `senior-qa` · `security-review` ·
`web-performance-optimization` · `senior-devops` · `release-engineering` (installers, signing,
versioning, go-public) · `claude-api` / `agent-tool-builder` (MCP work) · `github-readme` ·
`update-docs`.
Five are in this repo: `cronsole`, `source-doctor` and the two job skills below (tracked in `skills/`, linked into
`.claude/skills/`), and `release-engineering` (in `.claude/skills/`). The rest live at
**user scope** (`~/.claude/skills/`, `~/.claude/commands/`; moved 2026-08-23, `api-architect` 2026-11-27) and are
available in every repo — don't re-add copies here.
`cronsole-windows-jobs` and `cronsole-claude-routines` are tracked in `skills/` too (moved from
`agent-skills` on 2026-11-27; this repo is their source). They cover **designing the jobs Cronsole
schedules**, which is not what the `cronsole` skill covers and not a place to move any of its content
to. `scripts/test-skill-scripts.ps1` tests the helper scripts `cronsole-windows-jobs` ships.
**Commands** (Claude Code): `/doctor` and `/sync-surfaces` — see [*Claude Code only*](#claude-code-only). Without
Claude Code, their steps are plain markdown in `.claude/commands/`.

**Subagents:** `native-agent-engineer` (anything under `agent/`, incl. the coming launchd agent) ·
`template-curator` (catalog/registry) · `test-engineer` — these three are in this repo. The
general-purpose set — `api-designer` · `backend-designer` · `frontend-designer` ·
`frontend-developer` · `fullstack-developer` · `project-manager` · `technical-writer` — is at **user
scope** (`~/.claude/agents/`) since 2026-08-23. `Explore` and `Plan` are built in.

**MCP — two different surfaces share `.mcp.json`** (gitignored; seeded from `.mcp.json.example`):
- **Dev tooling** that helps you *build* Cronsole: whatever `.mcp.json.example` seeds. **The file is
  the list**, so it is not repeated here; read it rather than a copy that drifts. `context7` is the
  one with a rule attached: check library docs with it before writing code.
- **`cronsole`** — Cronsole's *own* server, which lets an agent *use* a running Cronsole. Needs a
  built `dist/`, a running backend, and `CRONSOLE_TOKEN` exported in the environment the host was
  launched from (Windows: a *fresh* terminal). Unset → the literal `${CRONSOLE_TOKEN}` is forwarded,
  the API 403s, and the server refuses to start, so the tools go *missing* rather than erroring
  ([#8](docs/troubleshooting/README.md#8-every-mcp-tool-returns-403-invalid-or-expired-token),
  [MCP Server Guide](https://cronsole.ai-automation-tools.dev/docs/mcp-server.html)).

MCP rules that don't change: **it owns no logic** — new behavior belongs in a backend route.
**Destructive-op gating is tiered** — only `delete_task` and `delete_template` are gated (`CRONSOLE_MCP_ALLOW_DESTRUCTIVE`),
**`CRONSOLE_MCP_READONLY` registers only `READ_ONLY_TOOLS`**, an allowlist in `tools.ts` applied at the one
registration door, so a new tool is hidden there until it is added to the list; it wins over the gate and
turns on for any value that is not clearly off. The gate is tiered, not the same switch:
and when off they are *absent* from `tools/list`. Bulk verbs are omitted deliberately: friction must
scale with blast radius and MCP has no equivalent of the UI's typed confirmation. The tool suite
stubs the HTTP client, so it **cannot** prove the wrapper and the API still agree — hand-drive a tool
after changing a route it wraps.

---

## 9. Invariants

Non-negotiable rules. **Every one has a reason recorded in
[`docs/DESIGN_NOTES.md`](docs/DESIGN_NOTES.md) — read it before arguing with or removing one.**

### Schedules & data model
- **All schedules stored as 5-field cron in UTC.** That is the storage, API, signed-agent-command and
  MCP contract. Conversion happens at the browser's edge only (`utils/timezone.ts` +
  `useScheduleZone`), once on submit. A zone must never reach storage or an MCP tool; every shifted
  field prints the stored UTC beside it.
- **A schedule picker compiles to cron; it is never a second representation.** `ScheduleBuilder`
  + `utils/scheduleBuilder.ts` hold five shapes (minutes · hours · daily · weekly · monthly),
  emit only on interaction — the round trip is not byte-identical, so writing on mount would
  rewrite every task merely opened — and go **unavailable rather than approximate** for an
  expression they cannot hold. They judge no platform's fidelity; that is the server's.
- **A refusal to convert must state its reason.** Declining to answer and answering "no problem here"
  must never be the same code path ([#60](docs/troubleshooting/README.md#60-a-schedule-is-stored-78-hours-off-and-the-ui-says-the-timezone-doesnt-matter)).
- **A weekday can be rolled across the UTC boundary; a day of the month cannot.** The agent
  resolves a `Weekly` trigger's UTC day+time to the local day it really lands on, because a week is
  always seven days. A `Monthly` trigger names a *fixed day of the month*, and the same roll would
  mean the 31st in January, the 28th in March and the 30th in May — no single value is right, so
  `TriggerBuilder` **refuses a monthly boundary that changes the local calendar date** and
  `TriggerReader` returns `null` for one rather than reporting a day the task does not run on.
  The other two unreadable monthly shapes are the same rule: a **restricted month set** (cron's
  month field has no home in `WindowsTrigger`, deliberately — see `daysOfMonth`) and
  **run-on-last-day** (cron's `L`, refused at the other end of the converter). A specific month
  therefore still reaches the replaced-with-hourly fallback, and says so.
- `(platform, externalId)` is unique. `PlatformConnection.config` is AES-256-GCM encrypted at the
  application layer; never log decrypted values.
- **`name` and `category` are Cronsole labels** — sync overwrites neither, and a rename is DB-only, so
  the UI keeps the real `externalId` on screen once they diverge. **Except a name the platform owns**:
  where the id survives a rename on the platform and Cronsole cannot rename it there (GitHub Actions,
  Vercel, n8n, Gemini, OAuth-read Claude), the connector sets `metadata.nameSource` — *where* the name
  is set, as a sentence — sync writes `name` back every pass, and `PATCH /api/tasks/:id` refuses a
  rename with that sentence (`nameSourceOf`, one definition). A connector that gains a rename verb
  drops the marker. Windows, declared Claude and native rows keep the label rule.
- **One gesture may fan out to several routes, but must then report per route.** Partial success is
  the normal case; a single verdict over a fan-out is a lie in one direction or the other.
- **On live-data screens, object identity is not entity identity** — key resets on the record's `id`
  ([#52](docs/troubleshooting/README.md#52-an-open-edit-modal-closes-by-itself-discarding-what-you-typed)).

### Removal, export & archives
- **No MCP verb may destroy an artifact on the machine.** `delete_task` wraps
  `DELETE /api/tasks/:id/native` and 400s every other platform; Windows removal over MCP is
  `untrack_task`. The check lives in the **backend route**, never the wrapper.
- **The pre-delete archive is a precondition, so it throws** and aborts the delete. It has no relation
  to `Task` and no cascade — it must outlive the row it describes.
- **Every artifact Cronsole writes needs a route that reads it.** Grep the format's version constant;
  if every hit writes it, the feature is half-built however green the suite is
  ([#65](docs/troubleshooting/README.md#65-an-exported-task-file-has-nowhere-to-go--and-restore-refuses-it)).
  Import and restore both create a **new** task, don't reattach history, and keep the archive.
- **Export has two formats and they never merge**: `native` (fidelity — Task Scheduler XML or the
  `cronsoleTaskVersion` bundle) and `template` (portability). It reaches no platform, so it records no
  capability.
- **Untrack 400s for `TASKHUB_NATIVE` always, and for `CLAUDE_CODE` only when the scheduled task
  is *declared*** in `PlatformConnection.config` — that row *is* the declaration, so removing it alone
  would have the next sync bring it back; use `disconnect_claude_routine`, which removes both. A
  `CLAUDE_CODE` row discovered through an OAuth session has no declaration to leave behind, so it
  untracks like any other platform's — before this, such a row (e.g. one whose scheduled task was deleted at
  claude.ai, leaving it `MISSING`) could not be removed by anything: untrack 400s unconditionally,
  `disconnect_claude_routine` 404s (nothing declared to disconnect), and `delete_task` refuses every
  platform but `TASKHUB_NATIVE`.
- **`createNativeTask` is the one definition of writing a native row**, shared by create, import and
  restore.

### Connectors
- Every platform implements `PlatformConnector`; **no platform-specific logic outside that layer.**
- **"Cannot" and "has not yet" are different cells.** `unsupportedVerbs` (a boundary) outranks every
  reachability rule and makes refusals a `400`, not a `502`. `declared` is a promise, `verified` is
  evidence, `unsupported` is a boundary.
- **Hosted does not imply observer, and the first counter-example is the one that proves `access` is a
  declaration rather than a tally.** `GEMINI_TRIGGERS` is a *controller* over somebody else's HTTP API:
  every interface-mandated verb reaches a documented `v1beta` endpoint, so `unsupportedVerbs` is **empty**
  — the only connector where it is. Its `run` is the real scheduled invocation (the same agent, prompt and
  sandbox, on the platform's own execution list), which is exactly what GitHub's and Vercel's refused `run`
  is *not*, so the three together are the argument that a verb is judged by what it does rather than by
  whether an endpoint exists. `updateAction` is absent rather than declared unsupported: editing a
  trigger's prompt is *not yet*, not *cannot*. **`updateSchedule` is absent for the opposite reason,
  and it was found by driving the API rather than by reading it**: `PATCH …/{id}` is the documented
  update endpoint, it takes `status` and `display_name`, and it answers `400 Unknown parameter
  'schedule'` — no `PUT`, no field mask — so a trigger's *when* is fixed at create time on `v1beta`.
  An **optional** verb's boundary is stated by absence (GitHub's rule in reverse: it names only the
  *mandated* verbs it refuses), which is why the empty `unsupportedVerbs` above still holds.
  Declaring it bought exactly one thing: a `declared` cell that could only ever fail, handing Google's
  word `schedule` back to a user who never typed it. **And `interaction.input` is written as a string
  but read back as a structured array**, so reading only the write spelling dropped the prompt from
  every synced trigger — including one Cronsole had just created *with* that prompt
  ([#82](docs/troubleshooting/README.md#82-a-gemini-trigger-loses-its-prompt-on-the-first-sync-and-edit-schedule-fails-with-googles-word)).
  **The tracked set is declared and constant** (`['Gemini']`)
  because an API key is scoped to one Google Cloud project and sees a flat list — there is nothing to
  name, so `extractCategory` returns a constant for the reason Claude's does.
  **Its run evidence is read in the platform's own vocabulary, checked against the wire
  rather than the docs** — the executions array is `trigger_executions` (not `executions`, though the
  sibling `GET /triggers` really is `triggers`), the success word is `completed` (the docs say
  `succeeded`), and in-flight is `in_progress`. `isSuccessStatus` / `isPendingStatus` are one
  definition shared by the connector and `taskHealth`. The first bug hid the second — an always-empty
  list meant the wrong success word could never fire, so a partial fix would have flipped every
  healthy trigger to `critical`
  ([#83](docs/troubleshooting/README.md#83-a-gemini-trigger-runs-fine-cronsole-shows-no-run-history--then-calls-a-good-run-a-failure)).
  It **reports run outcomes**,
  so it gets a real `scoreTask` arm plus one signal no observer can produce: a trigger the *platform*
  paused after `max_consecutive_failures`, which is GitHub's silent auto-disable with the count published.
  And it is the one platform that **stores a zone itself** — `{ schedule, time_zone }` against a 5-field
  UTC contract — so `utils/cron.ts`'s `shiftCronToUtc` is the single server-side conversion in the repo:
  everything Cronsole writes is `UTC` (exact round trip), everything it reads is normalized with the
  platform's original pair kept in metadata, and an expression with no honest UTC equivalent is `null`
  **with its reason**, never a guessed cron. A multi-value hour at one minute is **enumerated**
  (`0 */6` → `0 4,10,16,22`) when every day fires or no hour crosses midnight — so every reader of
  a stored cron must accept an hour list: `describeCron`, the picker's `cronToShape`, and the
  Windows converter (an evenly spaced list is a `PT{n}H` repetition, never the hourly fallback).
- **A read-only observer is a finished connector, and its boundary is fixed rather than derived.**
  **Two of them ship** — GitHub Actions and Vercel Cron — and both refuse the same three verbs by
  different routes, which is the point: the boundary is a property of the *connector's design*, not
  a count of unbuilt cells. Vercel's `run` is refused although a cron path is an ordinary HTTP
  endpoint (calling it bypasses `CRON_SECRET` and is **not the scheduled invocation**), and its
  `setStatus` because Vercel has no per-cron switch at all — crons are enabled per **project**.
  GitHub Actions reads scheduled workflows and changes nothing; `run` / `create` / `setStatus`
  are named in `unsupportedVerbs` as a **constant, not a getter** — Claude's answer changes with
  the install, this one is a property of the connector's design, and two of the three are
  refused *despite* having APIs (a `workflow_dispatch` run is not the scheduled run; enabling a
  workflow is a repository-state change). The optional verbs stay unsupported by **absence**, so
  each boundary is stated once. A sync where *every* source failed **throws** rather than
  returning `[]`, or `reconcileMissingTasks` reads one revoked scope as a mass deletion; a
  partial failure returns what it has. And a schedule it could not *read* is `null` **with a
  reason**, never an assumed cron. **Which of the two a connector is, is declared** — a
  `PlatformDescriptor.access` of `controller` or `observer`, served on the matrix and read by the
  Sources tab and `list_platforms`. Counting the cells instead would make a finished read-only
  connector indistinguishable from one whose write verbs are merely unbuilt, which is the whole
  thing the field exists to say.
- **Which sources a user sees is a union of three facts, and only one is a preference**
  (`utils/sourceVisibility.ts`, one definition for the rail and the Sources tab). Shown = asked
  for in `settings.shownSources`, **or** holds tasks, **or** has a connection — so opting in is
  additive, connecting never needs a second gesture, and **a source holding tasks can never be
  hidden**. It is a *show* list rather than a hide list for the same reason: a platform added to
  Cronsole later is absent from every existing list, so it arrives opt-in without a migration.
  A fresh install shows Windows and Cronsole-native; the rest are added from **Explore sources**,
  and that route existing is what makes hiding safe rather than indistinguishable from missing.
  **`shown` and `configured` are two facts, and the Sources tab renders both on different
  controls** — its three views (`?focus=connected|available|links`, one definition in
  `SourcesScreen`) split on `configured`; the eye switch on each card is the only thing that reads
  `shown`. Collapsing them is the tempting simplification and it destroys the union rule: adding a
  source would have to connect it. So *Available* holds two groups — added-but-unconnected first,
  because that is the state with something to do — and **an unconnected source states what would
  connect it** (`sourceSetupHint`): a panel to open, or a sentence and no button where nothing you
  could type would help. `?focus=yours` stays a legal alias; a stale link landing on the wrong view
  is indistinguishable from a broken one.
- **A refresh and an import are two requests, and must stay two.** `POST /tasks/sync`
  `{ categories }` **clears the untrack exclusions** inside those folders — naming a folder is the
  gesture that started tracking it — while `{ scope: 'tracked' }` must never clear one, or a
  routine refresh silently undoes a deliberate removal. A refresh still *creates rows* for new
  tasks inside folders already tracked; what it cannot do is adopt a new folder.
  **A refresh's include-set is the platform's own record of what you asked for, which is not always
  the rows.** `TaskService.trackedCategories` reads stored rows because that is how a Windows folder
  becomes tracked — you pick it in the discovery modal and the rows are the only trace. A connector
  whose tracked set is *declared* implements `PlatformConnector.trackedCategories(config)` instead
  (GitHub Actions: the watched repositories). Deriving from rows made *adding a repository* unable to
  adopt anything — no rows, empty include-set, every workflow filtered out, **Sync reporting success
  over nothing** with no second gesture to reach for, because the discovery modal talks to the agent
  ([#75](docs/troubleshooting/README.md#75-a-github-repository-is-watched-sync-succeeds-and-no-workflows-ever-arrive)).
  It changes only which categories are *included*; it must never clear an exclusion.
  **When the declaration has to be expanded by the platform** (a watched GitHub *owner* names no
  repositories until GitHub is asked), the sync returns the resolved set as
  `SyncOutcome.trackedCategories`, which outranks the synchronous method.
- **A sync reports what it *looked at*, not only what it kept.** `SyncOutcome` carries `notes`
  (coverage — success information, so it obeys `toastOnSuccess`), `warnings` (what it could not do
  while still returning what it had — never suppressible, the untracked sentence's rule) and
  `partial`. Returning a bare `TaskInfo[]` stays legal for a connector with nothing to add. The
  reason is that **"found nothing" and "looked at nothing" render identically**: a repository whose
  workflows are all push-triggered imports zero tasks and is working perfectly, which is the same
  empty screen as a broken sync — and that ambiguity hid a real defect until the DB was read by hand.
- **Periodic sync is the refresh half on a timer, and only that.** On by default per connection
  (`syncIntervalMin`, default 30, NULL = off), it calls `syncConnection` — the body shared with
  `POST /tasks/sync` — with `scope: 'tracked'`, so it can neither adopt a folder nor clear an
  exclusion. `autoSyncAt` records the last *attempt* and `autoSyncError` its failure; a second copy
  of the sync body is how a timer would learn to import.
- **`partial` means add and refresh, but retire nothing** — the #74 rule generalized off the agent.
  A truncated listing or one unreadable repository is a *narrowed reader*, not an emptier platform,
  so `reconcileMissingTasks` is skipped for that pass. The 50%-retention guard does not cover it:
  100 of 140 looks plausible, which is what makes a partial view worse than an empty one.
- **`complete` is `partial`'s mirror: an empty listing retires everything only when the connector
  vouches for it.** The route never reconciles on `[]` by default — an offline agent or a failed
  read also returns nothing — so deleting a source's *last* task was never noticed and every row
  stayed `ACTIVE` ([#95](docs/troubleshooting/README.md#95-every-claude-routine-was-deleted-and-cronsole-still-shows-them-active)).
  `SyncOutcome.complete` says *"this successful read is the whole platform"*; it lifts the empty
  and retention nets and is never set alongside `partial`. Claude's OAuth read sets it, and a
  malformed 200 is a surface change, not an empty account — otherwise one bad body retires all.
- **A platform that reports no run outcomes says `unknown` in its own terms, permanently.**
  `metadata.reportsRunResult` is present-and-false, never absent, and `scoreTask` dispatches on
  platform with **no fallback arm** — the Windows branch used to be the `else`, so every other
  source read an absent Windows snapshot and was told to *"republish the agent"*, advice about a
  component it does not have. Vercel is the permanent case: it publishes no cron run history, so
  scoring `enabledAt` would report every configured cron healthy. **`configured` and `working` are
  different claims**, and only the first is knowable there.
- **Health reports evidence, never preconditions**, and never has a side effect (Claude's documented
  fire endpoint *fires* the scheduled task). `UNKNOWN` is the absence of a verdict and must rank above
  healthy in any summary; failure evidence ages out (15 min), connection evidence renews itself.
  `lastSync` has exactly one writer. **A surface derives health from `connector.getHealth` when
  asked; it never reads back a cached column** — `PlatformConnection.healthState` is written only by
  the dashboard's poll, so the matrix served a stale `OFFLINE` to every MCP session
  ([#40](docs/troubleshooting/README.md#40-the-sidebar-says-windows-is-online-and-synced-just-now-while-every-agent-request-times-out),
  [#42](docs/troubleshooting/README.md#42-the-dashboard-says-synced-7m-ago-over-a-task-list-from-yesterday),
  [#48](docs/troubleshooting/README.md#48-windows-sits-at-degraded-for-hours-while-the-agent-is-perfectly-healthy),
  [#62](docs/troubleshooting/README.md#62-windows-reports-not-responding-15-seconds-after-every-successful-request),
  [#66](docs/troubleshooting/README.md#66-two-cronsole-surfaces-disagree-about-the-agent-in-the-same-second)).
- **Claude has two doors and keeps both**: the documented per-task fire token (declared registry
  mode) and the undocumented OAuth `/v1/code/triggers` API (full read/write). `unsupportedVerbs` is
  therefore a **getter** — any test asserting Claude's capabilities must mock the credential. Delete
  is impossible on both, verified by enumeration.
- **The account credential is read at call time, never stored, never refreshed.** A task manager may
  not invalidate the login of the tool that created it.
- **A native `EXEC` child gets an allowlist (`childEnv()`), never `process.env`** — this process holds
  the key encrypting every stored platform credential. Tasks state their execution host
  (`services/runtimeContext.ts`): a native job runs where the *backend* runs. **`passEnv` is the one
  door out, and it is by name**: EXEC/SCRIPT may list variables to copy from Cronsole's environment;
  `PROTECTED_ENV` (every `backend/.env.example` key, held by a test) and any `CRONSOLE_*` name are
  refused, an unset name is a `ran: false` refusal, and the values are redacted as `${env.NAME}`.
- **Four native job types** — HTTP · EXEC (Programs) · SCRIPT · CHECK ([ADR 0002](docs/adr/0002-native-job-types.md)).
  A type is a permanent rail row, so the test is "a different *kind* of thing", not "useful".
  `SCRIPT` carries its body and uses a fixed interpreter allowlist; `CHECK` is the only type whose
  failure is a fact about the system rather than a bug in your script.
- **A native tick decides; it never waits for a run** ([ADR 0004](docs/adr/0004-native-run-policy.md)).
  `NativeScheduler.tick` finds what is due, advances `nextRunTime` from *now* and starts each run
  on its own — awaiting them made one slow job hold up every native task. What a task does when it
  comes due while still running, and whether it retries or catches up, is **`job.policy`**
  (`overlap` skip|queue, `retries` 0–5, `retryDelayMinutes`, `catchUp`), normalized by
  `buildNativeJob` with defaults dropped. **Retry only `ran && !success`**: never a run that could
  not start, never Run now, and **never a `CHECK`** — `validateJob` refuses it, because retrying a
  measurement until it passes hides a real outage. Every attempt is an `ExecutionLog` row; only the
  last notifies. Run now joins the overlap set (`claim`/`release`) and is refused while running —
  `busy: true` from the connector, a **409 that records nothing** (no history, no health
  evidence, no notification), since a refused click is not a run.
  `timeoutMs` goes to 24 h, default still 5 min. **`policy.runAfter`** chains native tasks:
  `afterRun` fires once per *finished* run (final attempt, or Run now) on `success`/`failure`/
  `always`, each dependent through `launch`. Only a native predecessor, checked at save against the
  DB by `nativeChain.runAfterError` (missing, foreign, non-native, self, loop), and a chained task
  may have no schedule.
- **A native job stores a *reference* to a credential, never the credential**
  ([ADR 0003](docs/adr/0003-per-job-secrets.md)). `${secret.NAME}` in a url · header value · body ·
  arg · env value — refused in an `executable`, an `interpreter` or a check assertion, by name. The
  value lives AES-256-GCM encrypted in **`TaskSecret`**, a **relation and never a `Task` column**:
  Prisma returns every scalar by default, so a column rides into every task read, export and archive
  unless all of them remember to exclude it. **No route returns a value** — the absence of a read
  path, not a filter. `executeJob` both substitutes and redacts the value back out of the log, at
  the one point every job type funnels through, for the reason `ran` is stamped there. Secrets are
  not in `metadata.job` (a job edit *replaces* it), not in the export or the archive (both outlive
  the moment), and **cascade away with the task** — the opposite of `TaskExclusion`. A
  referenced-but-unset secret is a **run-time** refusal (`ran: false`), never a create-time one:
  import, restore and template-apply all legitimately produce one, so every write reports
  `missingSecrets`. **`${secret.NAME?}` is the one declared exception**: optional, resolves to `''`
  when unset and is never `missing` — for a key that only *enables* something. Save-as-template
  refuses a secret-bearing job outright.
- **A dispatch timeout is not a failed dispatch — answer it with evidence.** Gemini's
  `POST /executions` holds the connection while the agent works, past every sane client timeout, so
  a manual run of a healthy task was reported *"Run now failed"*, written to `ExecutionLog` as a
  FAILURE and put on the dashboard banner while the platform's own history showed it completing.
  Raising the timeout is the wrong fix (the ceiling is the agent's whole runtime); on a **transport**
  timeout only, re-read the platform and look for a run started since the request. The check must be
  able to say no, or it is just a way of never reporting a failure.
- **`runTask` returns `ran` alongside `success`.** A job that ran and failed is a `200` with
  `success: false`; only "could not start" is a `502`
  ([#59](docs/troubleshooting/README.md#59-a-check-that-correctly-finds-a-problem-is-reported-as-could-not-run-the-check)).
  `ran` is stamped once, in `executeJob`. **And every reader of that result asks `ran`, not
  `success`** — the `run` capability cell means *"Cronsole can trigger a run here"*, so a check
  that correctly fails is the verb **working** (`runVerbSucceeded`, one definition). Recording it
  as a failure marked a healthy platform broken on the Sources tab and blamed it for a fact about
  the user's disk — #59's shape one layer up, in a line whose own comment stated the right rule
  ([#77](docs/troubleshooting/README.md#77-the-sources-tab-says-a-verb-failed-and-names-your-own-broken-file)).
- **`createTask` returns `refusedBeforeCalling` — the same split, on the create path.** A create can
  fail because the *caller* asked for something impossible (an unknown tool type, a saved MCP server
  that does not exist, a missing prompt) or because the *platform* declined, and one status code
  cannot serve both: a `500` means **retry**, and retrying an identical bad request never helps. Set
  it on any refusal the connector reaches **without contacting the platform**; the route then answers
  `400` and the message names what to change. Absent means "we called out and it went wrong", which
  is the safe default for a connector that has not thought about it. Found by driving the new MCP
  create: *"No saved MCP server called X. Saved servers: resend."* — a message carrying its own fix —
  was arriving as a 500.
- **A connector's success message is the caller's answer, and the route may not overwrite it.**
  `describeGrant` states what a Gemini create actually granted (the tools, the domains, and that a
  supplied credential now lives on the platform), §9 requires that confirmation because **reach is
  the consequential half of creating an autonomous task** — and the route replaced it with
  `'Task created successfully'` for every caller, so it reached nobody. `result.message ||` default,
  not a constant. [#65](docs/troubleshooting/README.md#65-an-exported-task-file-has-nowhere-to-go--and-restore-refuses-it)'s
  shape: grep what you produce, and if every hit writes it, the feature is half-built.
- **`buildNativeJob` / `validateJob` have one definition**, shared by create, edit and the connector —
  a second definition is how an edit produces a spec creation would have refused.
- **n8n reports outcomes, runs through one door, and is the one source whose zone the user must declare.**
  A task is a workflow with an enabled Schedule Trigger **or, by default, any other enabled trigger**
  (`includeOnDemand`, on unless explicitly `false`) — an on-demand task has `schedule: null` and
  `metadata.onDemand` + `triggers` + `scheduleReason`, never `scheduleUnavailableReason` (no
  schedule by design is not a schedule Cronsole failed to read). Turning the setting off **deletes**
  those rows in the route, or the next complete sync would call them MISSING. Workflows with no
  trigger are counted in the sync note, not dropped silently. Its rules are not cron and the API **omits defaults** (`{ field: "weeks",
  triggerAtHour: 6 }` is Sunday 06:00), so `services/n8nSchedule.ts` carries the node's defaults and
  refuses with a reason what no cron says — seconds, every *N* > 1 days/weeks/months (n8n counts from
  the last run), hours not dividing 24, several rules. (Hours that *do* divide 24 convert: the
  shared `expandHours` enumerates a multi-value hour into a UTC list — see the Gemini bullet's
  `shiftCronToUtc`.) Trigger detection is by name plus n8n's own `triggerCount` as the backstop
  for a trigger type nothing here names. The rules are wall-clock in the instance's
  `GENERIC_TIMEZONE`, **which the public API does not report**, so the connection declares it and
  with no zone the schedule is `null` with that reason — never read as UTC (#60). It reads the
  **published** graph (`activeVersion`), never the draft. `setStatus` (activate switches the whole workflow, webhooks too) and `create` are in
  `unsupportedVerbs`. **`run` is declared, not refused, since 2026-10-05**: the REST API still has
  no execute endpoint and a webhook is still a lookalike, but n8n's instance-level MCP server
  (`services/n8nMcp.ts`, 1.121+, `execute_workflow` in `production` mode) runs the **published**
  version through its **Schedule Trigger** — the scheduled invocation by Gemini's test. It needs a
  token the user generates (Settings › MCP access, *Available in MCP* per workflow), stored
  write-only as `mcpToken` beside the API key and verified at save by a real handshake plus a tool
  listing that must serve `execute_workflow`. The cell stays `declared` and `runTask` names the
  setup without it; `unsupportedVerbs` cannot say this because it has no config, and a getter
  reading the filesystem (Claude's) has no analogue for a per-connection fact. So n8n is a
  **controller** by Claude's declared-mode argument: a connector that can only fire still changes
  the platform. The trigger is **named only when n8n could not choose alone** (a webhook beside the
  schedule, two schedules), so an instance older than `triggerNodeName` still runs the common case;
  manual and error triggers are not choices in production mode. **A manual-only workflow runs in
  `manual` mode** — it has nothing to publish and never runs any other way than the editor's button,
  so the current version *is* the run it has; a form, webhook or chat trigger is left to n8n's
  refusal (it needs input). Both modes are chosen from the graph (`planRun`), never from the row. A transport timeout re-reads the
  execution list, Gemini's rule. Only schedule nodes keep their parameters at the parse (`toNode`), so a
  hardcoded HTTP token never enters a row; run output is node **names**, never node data.
  **Folders are metadata, never identity**: the API cannot report membership (`parentFolderId` is
  write-only), so an optional read-only Postgres role — five granted columns, less reach than the
  key — supplies `metadata.folderPath`, rewritten every sync and nested under `n8n` by the rail's
  one `subfolderPath`. Putting it in `externalId` would retire a workflow's history on every move.
  A failed folder read is a warning, never `partial`. Without readable folders the same field
  carries a **trigger group** (`groupBy`, default `trigger`: Scheduled / Forms / Webhooks / Manual…).
- Prefer the connector that unlocks several sources (one POSIX agent → launchd + cron + systemd) over
  one that unlocks a single cloud scheduler. An **observer** (read-only) connector is a finished
  state, not a stalled one — and a boundary stays a *finding about the platform*, re-checked when
  the platform ships a new door (n8n's `run`, above, was a correct refusal for one day).

### Agent ↔ server protocol
- The agent **always initiates** the WebSocket; the server never connects in. No `0.0.0.0` binds — it
  is a client.
- Envelope `{ type, payload }`, `noun:verb` types. Ping 30s; a watchdog retries a dropped connection every 30s (fixed, no backoff).
- Run commands are **HMAC-signed per session**. Anything that widens blast radius rides *inside* the
  signature (`folder`, `overwrite`, `createFolders`, and the restore XML's sha256).
- **A signed message is length-prefixed fields, never joined text** (wire protocol 2,
  `frameFields` / `AgentAuthenticator.Frame`). A separator can occur inside a name or description, and
  then one signature covers two commands. A new signed field is one more entry in the list; the
  action and trigger are framed lists nested as one field.
- **The backend will not sign for an agent on another wire version.** The agent announces
  `protocolVersion` in the handshake; `protocolRefusal` answers every write with a sentence naming the
  rebuild and `getHealth` reports degraded with it. Unsigned reads keep working. A wire change
  bumps the version at both ends and regenerates the golden vectors in both suites
  ([#108](docs/troubleshooting/README.md#108-every-windows-write-is-refused-with-a-sentence-about-the-wire-protocol)).
- **The agent gets no file-write verb** — it is elevated and local, so that would be a general
  arbitrary-file-write primitive reachable from the backend.
- **A retirement verb requires a reader that could have seen everything.** The agent's enumeration is
  bounded by its **token**, not by the machine: unelevated it cannot see `\Microsoft\Windows\TPM\`,
  `\UpdateOrchestrator\`, `\Pluton\` and a dozen more ACL'd folders — 86 of 371 tasks on a real machine.
  Every layer stayed honest and the product still asserted *"the platform no longer has this task"* for
  86 tasks that were running fine. **Connected, answering and elevated are three facts**, and `getHealth`
  only ever measured the first two. So an agent must report its integrity level, and `reconcileMissingTasks`
  may **add and refresh rows on a narrowed view but never retire one** — the 50%-retention guard does not
  cover this, because a systematically-blinded snapshot (285/374 = 76%) looks plausible, which is exactly
  what makes it worse than a catastrophically partial one
  ([#74](docs/troubleshooting/README.md#74-dozens-of-windows-tasks-go-missing-in-one-sync-and-the-agent-is-healthy)).
- **Cronsole creates only `\Cronsole`.** Two carve-outs (restore's `createFolders`, create's
  `createFolder`), both `false` by default, both signed, both naming every folder they created.
  `\Microsoft\` is refused in the backend *and* independently in the agent, for every verb that
  writes a definition: create, import, update, reschedule and delete. Run and enable/disable are
  allowed there; they change no definition. A task **name** is one segment and may not contain
  a separator, or it is a second folder nothing validated.
- **`\Cronsole-Stack\` is deliberately untracked** — it is the thing that runs Cronsole, not work
  Cronsole runs. Nothing enforces this; it is a standing choice.
- **What an elevated task runs lives in the clone, so the clone's permissions are part of the
  boundary.** `Protect-RepoFolder.ps1` leaves write access to the owner, Administrators and
  SYSTEM; `cronsole status` and `Register-CronsoleStack.ps1` report when others have it. It is
  reported, never applied: locking also removes access given to other tools. It does not cover a
  program running as the owner (a native job can edit `cronsole.ps1`), and no doc may claim it does.
- **Only the agent is elevated; the backend never is.** The backend runs native jobs, so an
  elevated backend makes every native job, and every package behind it, an administrator.
  `\Cronsole-Stack\CronsoleStack` runs `cronsole.ps1 up` at RunLevel **Limited** (database,
  backend, frontend, proxy) and `\Cronsole-Stack\CronsoleAgentKeeper` runs `cronsole.ps1 agent` at
  **Highest**. A process inherits its launcher's token, so the split is decided at launch and
  nowhere else: an elevated `up` or `restart` starts the agent and **hands the web tier to the
  Limited task** rather than starting it. `runtimeContext` asks the OS whether the backend is
  elevated and says so in `executionHost.summary` (create form, diagnostics, `list_platforms`).
  **Work that needs administrator rights is a Windows Task Scheduler task, never a native job** -
  on other systems, that system's own scheduler.
- **A launcher task is not the process it launched, and exactly one script may own a task name.**
  Every `\Cronsole-Stack\` task runs `wscript.exe` → `run-hidden.vbs`, which waits for its script
  (since 2026-11-03, so `IgnoreNew` really prevents overlap and a 10-minute limit ends a hung run),
  but the services the script starts are `Start-Process`ed and outlive it: `Stop-ScheduledTask`
  at most ends a script in progress, and **`LastTaskResult` is about one script run, never about
  the stack** — `cronsole.ps1 up` returns 0 even when something stayed down. **A repetition must
  hang off a time trigger, never the logon trigger**: a logon trigger's repetition starts only at a
  logon, so re-registering mid-session silently disarmed the self-heal for days
  ([#102](docs/troubleshooting/README.md#102-the-5-minute-self-heal-stops-after-re-registering-cronsolestack)).
  Restarting is therefore a property of the *script* (`cronsole.ps1 restart`, on-demand elevated as
  `CronsoleRestart`), and **`up` may never be used as a restart** — it is idempotent by design, which
  is the same property that lets the 5-minute self-heal run at all. The name and description are
  **not** the definition: `CronsoleAgent` was registered by two different scripts with incompatible
  actions, `-Force` overwrote as documented, and for months the docs prescribed a bounce that
  returned success while changing nothing — **read a task's registered action**
  ([#86](docs/troubleshooting/README.md#86-stop-scheduledtask-on-a-launcher-task-reports-success-and-stops-nothing)).
  The corollary is that **every layer needs a keeper that runs as often as the failure can happen**:
  the Docker engine was started only at logon while the thing that ran every 5 minutes could merely
  warn it was down, so `up` now starts the engine itself.

### Frontend
- **Dark is the default; light is the toggle.** Theme persists at `cronsole.theme` (with `taskhub.*`
  read as a legacy fallback, assembled from parts so a rename pass can't neuter it).
- **Colour is a semantic role token in `index.css`, never a raw Tailwind palette utility**
  (`bg-amber-500` etc. are banned in `frontend/src`). Each role is a pair: `--x` (accent, used at low
  opacity) and `--x-text` (text on the page background — it must invert between themes while the
  accent must not). `-text` is not `-foreground`. A shared hue is not a shared role.
- **The palette is measured, not reviewed** (`__tests__/themeContrast.test.ts`, WCAG AA: 4.5 text,
  3.0 non-text). Colour is the one thing that breaks *silently* — a failing role renders perfectly
  — so every role is checked against **every surface it can land on**, not against the page. The
  2026-08-12 pass measured against white and left 26 pairs under the bar, because `muted` is the
  binding constraint and a status **dot** is non-text UI with no text beside it to rescue it.
  **Elevation steps away from the page background**, in whichever direction that theme's page
  sits: light cannot say "lifted" with "lighter" (the page is white), so it steps darker and
  keeps the order. Inverting it put `raised` at 1.04 — flatter than the card it sits above
  ([#78](docs/troubleshooting/README.md#78-the-light-theme-is-hard-to-read-and-every-value-looks-defensible)).
  `:root` must equal `.dark` exactly, or the default theme flashes a different palette before
  hydration on every cold load and nothing fails.
- TanStack Query for all server state; invalidate on `task:updated`. Mobile is first-class — every
  page passes a `<375px` viewport check.
- **Filter state is one `TaskFilters` object and lives in the URL** (`utils/taskFilters.ts`,
  `savedViews.ts`). A new drawer filter is a field on it, never a seventh `useState`. Built-in views
  are code, not `localStorage`. Tweaking a filter drops the UI to "Custom". **Because the slice *is* the
  URL, a route away from the dashboard must carry it and a route back must know where it came
  from** — `utils/taskRoute.ts` is the one definition of that round trip (query on the detail URL so
  it survives a reload; origin path in history state, validated as an in-app path).
- **The rail's filter field narrows *routes*, never the list, so it is presentation state and
  never a `TaskFilters` field** (`utils/railFilter.ts`, local `useState` in `SourceRail`). Putting
  it in the URL would make two links that show the same tasks — branch expansion's rule, one
  control over. It is also not persisted: a narrowed rail is something you are doing right now, and
  finding the sidebar still filtered tomorrow reads as a platform that has disappeared. It searches
  sources and folders only; the **Scopes rows are exempt from it** — *All tasks* means "stop
  narrowing", and a query matching nothing must still leave a route back to everything. A node survives if it matches **or**
  a descendant does, and the two cases keep different children: a node that matched keeps all of
  its (so you can drill in), a node on the path to a hit keeps only the hits. It reports what it
  **searched** beside what it found, `SyncOutcome.notes`' rule in the UI. Two things it may
  **never** narrow: **a reorder still reports the whole band** — `orderBy` drops every record the
  reported list does not name, so reporting the filtered rows destroys the rest (five pins, a query
  matching two, one drag, three pins gone from a synced preference). *(The second rule — a
  persisted rail tab may not swallow a hit, `shownRailTab` — went with the tabs on 2026-11-13.)*
- **No rail list draws unbounded, and none truncates silently.** Every collection, pin and folder list
  stops at `RAIL_ROW_CAP` (10) and states the remainder (*Show 5 more folders*). **The source list
  is exempt**: which sources appear is already the user's choice (`shownSources`), so capping it
  hid sources they had asked for — Gemini and n8n, sorted last, at the old cap of 4. One definition in
  `capRows`, one over the cap left alone because *Show 1 more* costs a row to save a row. **A list
  of filter matches is never capped and a list a match dragged along with it always is**: capping
  the first hides the row you typed for, lifting the second turns one hit on `AI-Lab` into all
  eight of its subfolders (`FilteredRail.liftedLists`). **A disclosure is never capped either** —
  the `\Microsoft\` group sorts last and exists to say what is held back, so a plain cap would hide
  it first on the machines with most to disclose, and behind a fold is most of the way to fenced.
  *Show more* is one-way — a list you opened is a list you went looking in.
- **One Scopes list, then Sources on their own** (since 2026-11-13, replacing the same day's two
  sliders). *All tasks · Favorites · Collections · Pinned* are four rows in one **Scopes**
  section — all of them answer *which tasks* across sources, so they share a list. A scope row is
  lit only while it is *actually selected*, so picking a source card unlights it. **Collections
  and Pinned each open a gallery in the main area** (`ScopeGallery.tsx`, `?lens=collections|pinned`
  — not a `TaskFilters` field and not in `FILTER_PARAM_KEYS`, so `setFilters` drops it and any
  rail pick leaves the gallery); the rail lists neither, so it stays the tree. While a gallery is
  open **no other row is lit** — the filters behind it do not describe the screen — and
  Collections stays lit while one collection's tasks are shown, since collections have no rows of
  their own. The galleries read the same `buildSourceTree` pass, so a card's count is the rail's
  by construction. Sources are **never** folded into Scopes — the platform tree is what you
  navigate by. A pin is still not a collection: **two galleries**, and only a collection's card
  has rename. **An observed
  tree is rows**: a source is a card, but its folders inside it stay rows, because they nest and
  their counts scan as a column. The rail carries **no** task total, sync time or online summary:
  the dashboard heading counts the tasks and `HealthStrip` is the one surface for sync state
  ([#66](docs/troubleshooting/README.md#66-two-cronsole-surfaces-disagree-about-the-agent-in-the-same-second)).
- **A source card states its platform on its tile, and health beside it in words** (`platformAccent`
  tile + `sourceAccentGlyph`, the same `PLATFORM_ACCENT` table the Sources tab reads); health is a
  dot *and* a label, never a tint on the identity colour, because reading *which source* and *how it
  is doing* off one colour is what the two-token split exists to stop. **Health is not
  exception-only**: a healthy source says *Online*, and one with no connection says *No health
  reported* — suppressing either makes *connected and fine* and *not connected* the same absence.
- **The rail's own controls leave the scroll.** The **collapse toggle sits beside the filter box in
  a header pinned to the top** (since 2026-11-13 — at the bottom it was a 24px grey glyph nobody
  found); *Explore sources*, *Manage sources* and the help `?` live in a bar pinned to the bottom. They used to sit under
  the tree and fold with it, which put the only route to a platform you have **not** added off
  screen on any real machine — and that route existing is what makes an opt-in default set safe
  rather than indistinguishable from a missing platform.
- **The source rail is navigation, and navigation must not invalidate the slice.** Its dimensions
  (source, category, favorites, collection) are excluded from `filtersEqual` and `activeFilterCount`
  *by omission* — legal only because a rail selection is never hidden. Every node applies
  `RAIL_SCOPE_RESET`; every count neutralizes every rail dimension. The rail may show `0` (a route to
  an empty place is the point); a filter chip may not.
- **A collection's membership is declared; every other lens is derived.** Collections and favorites
  are per-user joins keyed on `Task` with a cascade — never columns. `TaskExclusion` is the opposite
  shape, keyed on `(platform, externalId)`, because it must outlive the row. **A pinned folder is
  therefore not a collection** — it is derived, so it is a `RailPin` preference (`utils/railPins.ts`)
  shown in its **own** gallery (the Pinned scope, beside Collections — `ScopeGallery.tsx`),
  storing no foreign key, reading its target node's count rather than re-deriving one, and
  surviving its target's disappearance at `0`.
- **The rail reorders per band, and each band's order is written where that band's record already
  lives** — `railPins` for a pin, the new `sourceOrder` preference for a platform,
  `TaskCollection.position` for a collection. A fourth record holding *"the rail's order"* would be
  a second definition of the collection order the server already serves, free to disagree with it,
  and the disagreement would show only as a rail that reshuffles itself on reload. The rail reports
  the move and never the store: `onReorder(section, keys)` hands back **the whole band** in its new
  order, because a `(from, to)` pair applied to an empty `sourceOrder` would name two platforms and
  leave every other row unordered beneath them. A row may not cross sections (three sections, three kinds
  of record), sources stay alphabetical until dragged so a later-shipped platform lands at the
  bottom rather than reshuffling an arranged rail, and folders *inside* a source are never hand
  ordered — they come and go with the tasks. **Drag has a keyboard twin** (`Alt+↑/↓`, one step of
  the same move): the rail is navigation, and an order only a pointer can set is one a keyboard
  user does not have.
- **A preference follows the account; only a fact about the device stays in the browser.**
  `localStorage` is scoped to an *origin*, so the same install at `localhost:8080` and at a
  Tailscale name is two stores — collections and favorites crossed over (rows), pins and saved
  views did not, and both draw the same sidebar. The whole `cronsole.settings` blob now syncs
  through `UserPreference` (`routes/preferences.ts`, one opaque JSON row per user; the server
  stores it and never reads it, or the shape gets a second definition that drifts silently).
  **The client hydrates before it may ever push**, and a browser holding untouched defaults does
  not seed — otherwise opening the dashboard once on a phone flattens the desktop. Conflicts
  resolve by recency over the whole document, never field-by-field. Theme, the API-origin
  override and the session token stay per-browser *because they describe the device*, and theme
  additionally is read before login.
- **A calendar is a layout, not a second question, and the day an instant lands on is the
  reader's.** The Calendar view draws the same filtered slice every other view draws;
  `GET /api/tools/occurrences` (`services/occurrences.ts`) walks the stored UTC cron and takes **no
  timezone** — `utils/calendar.ts` buckets by day through the same `dayKeyIn` that decides *due
  today*, or the grid disagrees with the times on its own cards. Two refusals it may not make
  quietly: a task it **cannot** place (no cron, or a `metadata.scheduleReason`) is listed with its
  reason rather than omitted, because a silently missing task is indistinguishable from a deleted
  one; and the per-task walk stops at a cap and reports **where** it stopped, because a month whose
  second half is empty reads as *"it stopped running"*.
- **A count beside a control describes the population that control governs** —
  `applyTaskFiltersExcept`, with the hidden count derived, not counted separately.
- **`isSystem` has two ways in, and both are the server's.** A Windows task under `\Microsoft\` (the
  folder rule), or a task **you** filed there with *Move to system tasks* — a per-user `TaskHidden`
  join, `TaskFavorite`'s shape, never a column. `TaskService.isSystemTask(externalId, platform,
  hiddenByUser)` is the one verdict, and **every surface that applies the system lens passes the
  third argument** (task list, task health, the idle report, calendar occurrences): a task hidden
  on the dashboard and shown in the calendar would be two answers to one question. The list sends
  `hiddenByUser` beside `isSystem` only so the modal can offer *Move out*; an OS-owned task is
  refused (400) — there is nothing to move.
- **A judgement has one definition and it is the server's** — `isSystem`, health tier, task source
  (`services/taskSource.ts`), creatability and **deletability** (`usePlatformCreatability` /
  `usePlatformDeletability` over one `verbSupport`, three answers incl. `unknown`). Re-deriving one
  in the browser is the [#20a](docs/troubleshooting/README.md) shape, and it cuts both ways: the
  Delete button's hardcoded `{native, Windows}` pair meant a connector that *could* delete had **no
  delete control**, so the only removal on screen left the task running on its platform. A
  capability-gated control reads `unknown` as *show it* — hiding a destructive button because a
  request has not landed is worse than one the route refuses with a sentence.
- **A status readout may not change its own geometry** (masking hides colour, not layout —
  [#43](docs/troubleshooting/README.md#43-a-visual-regression-baseline-fails-on-one-pixel-or-on-a-layout-that-moved-by-itself)).
- **In-app help summarises a doc and links to it**; `HelpTopic.doc` is required and every link is
  resolved to a real file *and* heading by `docsLinks.test.ts`.
- **When one word covers two actions, split the controls; ask only if they cannot split.** Either
  way the options are named by consequence, not by file extension. **Import** takes a *file*,
  **Sync** reads a *source* — the chooser that used to ask which you meant was the weaker form of
  the same rule.

### Tools tab, bulk & reporting
- **Cross-task routes live on `/api/tools`**, not `/api/tasks` (everything there competes with `/:id`).
- **A bulk operation reports per item, never per batch** — one definition in `services/bulkOutcome.ts`
  (`updated` / `unchanged` / `refused` / `failed` / `skipped`). The **halt** rule is separate and
  belongs only to agent-touching verbs; a per-task refusal must not halt.
- **Friction scales with blast radius**: past 25 tasks the confirmation costs a typed count, and the
  dialog states the scope in words. Relocating a control is not a safety measure.
- **Dashboard selection came back (2026-11-13) under the rules that removed it** (2026-08-12).
  `SelectionBar` (grid and list only) runs the **same routes through the same runner** as Mass
  Actions (`utils/bulkRun.ts`: chunked at 100, halts, per-item report), so a selection and a scope
  cannot disagree about a run. It acts **only on what is on screen** — the selection is intersected
  with `filteredTasks`, so a filter change never leaves an invisible task in the batch and *Select
  all* means *all shown*. The console's four verbs go through `MassActionConfirm` with the
  selection **named** (`describeSelection`) and the typed count past 25; per-user labels
  (favorite, collection, system tasks — `POST /api/tools/tasks/favorite|hidden`) touch no platform
  and run on the click with Undo. Every button states how many tasks it would change, never the
  selection size. Selection is presentation state, never the URL.
- **Restore plans before it writes**, from read-only agent verbs, so `dryRun` is a real preview. An
  offline agent is a `502`, never a blind restore. Restoring does not track.
- **Bulk untrack is one transaction** (a row removed without its exclusion returns on next sync) and
  needs no agent. Its label is "Remove from Cronsole", never "Remove".
- **Bulk export reads the machine, not the tracked subset**; `\Microsoft\` excluded by default but
  **counted out loud**; a selection names what it could not export (`requestedMissing`).
- **Task Scheduler XML is UTF-16 LE + BOM, always**, from one definition (`toTaskXmlBuffer`); it never
  crosses a JSON boundary as text. **CSV is UTF-8 + BOM and neutralizes formula injection** (`=`,
  `+`, `-`, `@`).
- **`ExecutionLog` records runs Cronsole *performed*, not runs that *happened*.** A Windows task
  firing on its own schedule writes nothing, and a manual Windows `SUCCESS` means "the agent accepted
  the start". Windows outcomes live in `lastTaskResult`. `runKind` is derived at read time, only on
  `/api/tools/history`. The task card's **run strip** (`RunStrip`, from `GET /api/tasks`'
  `recentRuns`, the last 7) is this population and says so: a slot with no record is an **empty
  outline, never green**, a task with **no** record draws no strip at all, and its tooltip names
  what is and is not recorded for that platform.
  `lastTaskResult` is never folded in — two populations, one strip, would be §9's mixed summary.
- **A platform's own run history is a *live read*, never a second writer of `ExecutionLog`.**
  `PlatformConnector.listPlatformRuns` / `getRunOutput` (both optional, both `unsupported` by
  absence, `GET /api/tasks/:id/platform-runs[/:runId/output]`) exist because the rule above leaves a
  real hole: on a source that runs work by itself, the tab correctly said *"no recorded runs"* over a
  week of them. The two populations **render as two groups and are never summed** — folding one into
  the other would turn a table meaning "Cronsole did this" into one meaning nothing. Nothing is
  stored, so the platform half can fail alone and must say so rather than showing a short list as a
  complete one. **Output is fetched per opened run, never per list** (~90KB a transcript), and its
  refusals carry a reason: "still running", "produced nothing" and "aged out of the list" are three
  different facts. **The step list is part of the answer, not decoration** — an agent asked to email
  a report finishes `completed` having only called `write_file`, and no status can show that.
  `PlatformRunOutput` is `{ text, steps, facts, url }`: `facts` is free-form label/value pairs and is
  **printed, never parsed** (every source counts something different — tokens, jobs, an exit code — so
  a field per platform would make the shape a union of every vocabulary), and `url` is null wherever
  the platform has no page, which is the case on Gemini and Windows and precisely why the panel
  matters most there.
- **A credential Cronsole hands to a platform is stored deliberately or not at all, and the UI says
  which where it is typed.** Typed inline, an MCP server's `headers` reach `createTrigger` and no
  further: not `TaskSecret`, not metadata, not a log. **Saved as a preset, the value is stored** —
  AES-256-GCM inside `PlatformConnection.config`, beside the Gemini API key, which is the larger
  credential of the two and has been stored all along. The original rule said "used once and stored
  nowhere" and gave **lifecycle, not caution**, as the reason: the value is needed exactly once. Live
  use falsified that premise — it is needed once *per trigger*, again on every prompt edit (the
  definition is immutable, so editing is recreating), and again for every trigger using a rotated
  token, which had **no path at any price**: nothing on screen said which tasks used a given server.
  What survives unchanged is the half that was always right: **no route returns a stored value**
  (`redactPreset` is the only shape that leaves, reporting `hasHeaders` and never a hint — a header
  has no two-keys-to-tell-apart use the API key's four characters serve), and **a task stores a
  reference, never a value** — ADR 0003's `${secret.NAME}` rule one layer up, so every reader
  downstream (metadata, export, archive, log line, MCP response) is unchanged and none of them can
  leak what was never put there. `AgentToolInput` (has `headers` **and** `preset`) and
  `GeminiToolSummary` (can hold neither) stay two types for the original reason.
  **Resolution belongs to the connector** (§9's no-platform-logic-outside-that-layer), is **one
  definition shared by create and rotate** — a second copy is how a rotation sends what a create
  would have refused, and this one carries credentials — and a name with nothing behind it is
  **refused with the list**, never passed through as a credential-less server, which would fail later
  on a schedule as somebody else's 401. **A preset's URL is unique**, because a synced trigger reports
  `{type, name, url}` and nothing else: two presets on one URL make *"which triggers use this"*
  unanswerable and a rotation would rebuild the wrong one.
- **A platform whose task definition is immutable still needs an edit path, and it must say
  "recreate".** Gemini's `PATCH` takes `status` and `display_name`, so a rotated token — or a prompt
  needing one more sentence — would strand a trigger forever. `rotateCredentials` builds the
  replacement **first** (a failure leaves the original running), inherits a paused status (rotating a
  parked trigger must not resume it), and the route **rekeys the existing row** rather than deleting
  it — favourites, collections and run history hang off that row and a token rotation is not a
  request to lose them. A replacement that exists while the original survives is reported as a
  **failure**: the schedule now fires twice. **It carries `RecreateChanges` — a prompt, a schedule —
  because the machinery is identical whatever is being changed**, and restricting it to credentials
  left the ordinary case (iterating on a prompt) as a retype in Duplicate plus a manual delete.
  `updateAction` / `updateSchedule` stay `unsupported` anyway: they mean *change in place*, and this
  is a different act with a new platform id at the end of it — so the refusals on those two **name
  the recreate path** instead of reading as a dead end. **An omitted field is read back off the
  platform, never resent from the row**, or rotating a token silently reverts a prompt edited in the
  vendor's console; the row is then written from what the platform reports the replacement to be, not
  from the request. And an **inherited** schedule is converted through `shiftCronToUtc` on the way
  out, because the create writes `time_zone: UTC` unconditionally and echoing a real zone's
  expression back would move the trigger by the offset with nothing on screen to say so. **Rotating a preset
  fans that out** — every trigger referencing it is rebuilt, and per §9's fan-out rule the result
  **reports per task, never per batch**, because each one is an independent create-then-delete
  against somebody else's API. A trigger also carrying an *unsaved* MCP server is **skipped with its
  reason** rather than rebuilt: Cronsole never read that credential, so rebuilding would drop it.
- **A grant is refused with the list, never silently narrowed.** An unknown tool type is rejected
  before the call rather than dropped, because a create that quietly produces less reach than the form
  showed is worse than an error — and the same rule makes an empty `tools` array *absent* rather than
  `[]`, since the platform reads `tools` as a restriction of its defaults.
- **A credential is dropped at the parse, never filtered downstream.** A Gemini trigger's `tools` can
  carry an MCP server whose `headers` are bearer tokens, and an allowlist entry can carry header
  transforms that are the same thing by another name. `toToolSummary` / `readAllowlist` **never read
  those fields**, so no `GeminiTrigger` has ever held one — rather than parsing them and removing them
  later, which would leave every future reader (task metadata, an export, an archive, a log line, an
  MCP tool response) one forgotten `delete` from publishing somebody's token. `TaskSecret`'s rule
  pointed the other way: there no route *returns* a stored value, here no parse *produces* one.
  **What an agent can reach is shown; what lets it reach is not.**
- **Cronsole redacts what it *writes*; it never redacts what the platform already shows you.**
  `executeJob` strips `${secret.NAME}` values out of a native job's log at the one point every job
  type funnels through, because Cronsole **stores** that log. A platform's own log is different in
  the way that matters: it is the user's own output on a system they can already read, and it is
  **never stored here** — no row, no export, no archive, fetched per opened run and gone. Storage is
  what creates new exposure, so a live read needs no chokepoint; the day any of this is captured at
  sync time, it needs one first.
- **A verb the agent gained later must not report an old agent as unresponsive.** `agentRequest`
  takes `timeoutIsHealthEvidence`, false for optional reads added after a published build: silence
  from an agent that predates the verb means *"does not know this word"*, not *"not answering"*, and
  recording it would hold the whole platform at DEGRADED for 15 minutes because someone opened a tab
  — [#62](docs/troubleshooting/README.md#62-windows-reports-not-responding-15-seconds-after-every-successful-request)'s
  shape, manufactured by something that is not a health check. The refusal names the republish.
- **A platform that records history can be told not to.** Windows Task Scheduler's per-task history
  is a machine-wide switch, off by default on some installs, and a disabled log returns **zero events
  — identical to a task that has never run**. The agent reports `historyEnabled` as a third state
  (`true` / `false` / `null` = could not tell) so the two never render as one sentence, and the
  refusal says the setting is **not retroactive**: turning it on will not bring back the run the user
  came to read.
- **Absence of evidence is `unknown`, never `ok`**, and a claim never travels without its source.
  Disabled is not unhealthy. Never mix populations in one summary.
- **A preflight warns; it never refuses, and it says what it looked for.**
  `services/promptPreflight.ts` is the one definition (`POST /api/tools/prompt-preflight`, the form
  as you type; the same list on the create response, for a caller with no typing moment). Not one of
  its rules is certainly right — a prompt may legitimately hold a question mark — so **nothing gates
  a submit** and the panel says so, because a note a reader cannot dismiss by ignoring it is a note
  they stop reading. It returns `checked` beside `warnings` for the schedule-conversion reason: *"we
  looked and found nothing"* and *"nothing looked"* must not be the same response. It renders in
  **two** places, and `RecreateTriggerModal` is the more important — a Gemini definition is
  immutable, so every prompt edit after the first arrives there.
- **A diagnostic reports; it does not repair** — three of four agent-health incidents were the readout
  lying, so a "restart the agent" button would have restarted a working agent forever, and looked
  like it worked. A check may not fail its siblings; a check with nothing to measure is omitted, not
  rendered as a pass; a verdict another module owns is forwarded, never re-derived.

### Security
- **A `VITE_*` variable is public by construction, and clean source proves nothing** — Vite inlines it
  as a literal at build time. The guard reads the **build output**
  (`frontend/scripts/check-bundle-secrets.mjs`). Dev-only values must **fold** on
  `import.meta.env.DEV` so the branch and its string vanish from a build — a fold, not a convention.
- **Same-origin is the default for every build**, so one bundle is correct at every address it is
  served from; `setApiOrigin` refuses to store the sentinel
  ([#63](docs/troubleshooting/README.md#63-the-proxied-dashboard-loads-on-the-phone-but-cannot-reach-the-backend)).
- **Remote access is opt-in and single-origin**; the proxy binds loopback and Cloudflare Access is the
  gate. `TRUST_PROXY` stays off unless the proxy is the *only* route in — the test is "can the caller
  also reach `:3000`", so the same proxy yields opposite answers on Tunnel vs Tailscale.
  **An opt-in the self-healer cannot read is not an opt-in.** The opt-in is a per-machine, gitignored
  marker (`.cronsole-remote`, written by `cronsole remote on`) rather than an env var, because the
  reader is a Scheduled Task with a bare environment — and `cronsole up` starts the proxy from it, so
  the 5-minute self-heal covers it. `restart: unless-stopped` never undoes a deliberate stop and a
  profile gate blocks a plain `compose up`, so without this the proxy has **no keeper at all**
  ([#70](docs/troubleshooting/README.md#70-the-tailscale-url-is-dead-for-days-while-every-other-service-is-healthy)).
- **A tracked `.env*` file is an allowlist, not a habit.** `.gitignore` denies `.env*` and re-includes
  three `.env.example` files plus `frontend/.env.remote` — a build input (`vite build --mode remote`)
  holding one public routing value. The risk is not today's content but tomorrow's one-line diff to a
  file git has carried for months, which nothing would redden. `scripts/check-tracked-env.mjs`
  (CI `repo-hygiene`) refuses any unlisted tracked `.env*` path, **pins `.env.remote` to
  `VITE_API_URL=same-origin` and nothing else**, and scans every tracked env file for credentials.
  Credential patterns have **one definition** (`scripts/secret-patterns.mjs`), shared with the
  build-output guard — different populations, same fact.
- **A signature says who was *signed for*; only the row says who *exists*.** `checkToken` ends with a
  primary-key read of `User` and returns that row's id and email — `req.user` is never assembled from
  the claims. Without it a correctly-signed token for a deleted account stayed good for its whole
  life (up to `never`, for the API token the MCP server holds) and the `email` claim could never be
  corrected. The missing row is its own `403` (*"This account no longer exists"*, not
  *"invalid or expired"* — a caller told the latter goes to log in with credentials that are also
  gone), a DB that cannot answer is a `503` on the revocation lookup's fail-closed rule, and a
  revoked API token is still refused **before** the read. It costs one indexed read per authenticated
  request; the browser session's `jti`-free "no round trip" property was traded for it deliberately.
  There is **one door** — `verifyToken`, a synchronous payload-trusting helper with no caller left,
  was deleted in the same change rather than left as the cheap second definition.
- **A credential on a phone can do one thing.** A phone-shortcut token is an `ApiToken` with
  `runTaskId`, and `checkToken` — the one door — refuses it for anything but an exact
  `POST /api/tasks/<runTaskId>/run`: every other route, the token routes (so it cannot mint a
  broader one) and the Socket.IO handshake (no request → refused). Enforced in the door, never in
  the run route, so no route has to remember it. `runTaskId` is **deliberately not a foreign key**:
  `SetNull` would widen the token to the whole account when its task is deleted, `Cascade` would
  erase the record that it existed; a plain id fails closed (404) and stays listed. It is a `POST`
  because a GET capability link is fired by link previews and prefetchers.
- **Exactly one account-creation path: `POST /api/auth/setup`** (first run only). **Never re-add a
  register route for a test** — an integration test pins its 404.
- **No secret has a published default.** `config/secrets.ts` runs before anything reads
  `JWT_SECRET`, `ENCRYPTION_KEY` or `AGENT_PAIRING_SECRET`: a value that is missing, or is one
  Compose used to ship, is generated and written to `backend/.env` (environment, then that file,
  then generated). **`ENCRYPTION_KEY` is generated only while nothing is encrypted yet**; an
  install with data under the published key keeps it and warns at every boot, until `npm run rotate-key` moves it (backend stopped; all three encrypted stores in one transaction). An unwritable
  `.env` is a refusal to start, never an in-memory secret. Never add a default back to
  `docker-compose.yml`, and keep `:-` rather than `:?` there.
- **The API listens on loopback unless `BIND_HOST` says otherwise.** It can run commands on the
  machine, so it is not offered to the LAN by default, and the Vite dev server follows the same
  rule. The container sets `0.0.0.0` because its published port is what is pinned to `127.0.0.1`.
  The boot line states which interface is in use.
- **Framing is opt-in by origin, and embed mode talks only to those origins.** `VITE_FRAME_ANCESTORS`
  (`utils/frameAncestors.ts`, one parser) is read by `vite.config.ts` for the dev and preview
  servers' CSP `frame-ancestors`, and by `utils/embed.ts` as the only targets of `postMessage` and
  the only senders it accepts a theme from (and only from `window.parent`). Unset, the header is
  absent as before, but **an empty list never means "anyone" to the client**: nothing is posted.
  `?embed=1` outside a frame does nothing. The proxy keeps `frame-ancestors 'none'`.
- **`index.html` carries no inline script.** The proxy sends `script-src 'self'` because the
  session token lives in `localStorage`, so an inline script runs on `:7373` and is silently
  dropped on the proxied page. Boot scripts are files in `frontend/public/`
  (`noInlineScript.test.ts`). Styles keep `'unsafe-inline'`: React writes style attributes.
- **The API answers only to hostnames it knows** (`config/hosts.ts`, one gate for REST and the
  Socket.IO handshake). Loopback binding does not stop DNS rebinding, because that request does
  come from this machine; the `Host` header is the one thing the page cannot forge. Allowed:
  `localhost`, any IP literal, `host.docker.internal`, every `ALLOWED_ORIGINS` host, and
  `ALLOWED_HOSTS`. Never widen it to "any host when the list is empty".
- **First-run `/setup` needs the one-time code unless the request is a direct loopback one.** The
  code is written only to the backend log. "Direct" is read from the socket and the absence of
  forwarding headers, never from `req.ip`, so `TRUST_PROXY` cannot make a forwarded request local.
- **`ALLOWED_ORIGINS` is one list gating two surfaces** (REST CORS + the Socket.IO handshake), parsed
  once in `config/origins.ts`. No `Origin` header = always allowed (non-browser callers are gated by
  auth). Empty list stays permissive but warns at boot.
- WSS only. Secrets in `.env.local`, never in code. **Structured `exec` stays no-shell**
  (`{executable, args[]}`) — a shell is opted into explicitly, never implicitly.

### Template catalog
- **Templates are content, not code.** Edit `backend/src/catalog/bundled.ts` → `npm run registry:build`
  → commit `registry/` → **merge to `main`, which publishes itself**
  (`.github/workflows/publish-registry.yml` — one job that writes the registry and the gallery page
  to `ai-automation-tools/cronsole-site`). **The drift test catches an unbuilt `registry/`; the
  daily `Registry drift` workflow catches an unpublished one**
  (`scripts/check-registry-published.mjs`, comparing the live index's ids and sha256s against the
  committed artifact) — a stale CDN and a correct `registry/` are indistinguishable from inside the
  repo, so no test in the suite can see it. `pwsh scripts/publish-registry.ps1` remains the manual
  path and now **refuses to publish from anything but up-to-date `main`** (`-Force` to override):
  it mirrors the working tree, so a branch behind `main` republishes an older catalog and prints
  *"Published."* ([#68](docs/troubleshooting/README.md#68-the-hosted-registry-goes-backwards-after-a-successful-publish)).
- **Who a stale registry actually hurts is narrower than it looks.** `TEMPLATE_REGISTRY_URL` is
  commented out in `backend/.env.example` by default, so a default install reads the compiled-in
  `bundled.ts` and needs no publish at all. The hosted artifact is what the **public gallery** serves
  and what an install that opts in syncs — and `catalogSync` auto-syncs only `core: true` rows, so
  extended templates reach a user by being browsed and imported. Publish because the gallery is
  advertising a catalog it does not have, not because installs are broken.
- Registry files are **content-addressed** (sha256 over exact bytes): keep them LF, never hand-edit
  `registry/`. The publish target pins them LF too (`cronsole-site`'s `.gitattributes`), and the
  publish job refuses to run if that pin goes missing.
- **The registry base URL is frozen at `https://cronsole.ai-automation-tools.dev/`, from
  2026-10-23** *(owner's decision, 2026-10-23)*. The org front door repo
  `ai-automation-tools/cronsole-site` serves `index.json`, `templates/` and `packs/` beside the
  gallery `index.html`, so the page, `TEMPLATE_REGISTRY_URL`, the gallery's `REGISTRY_BASE`
  fallback and every human-facing link name **one host**. GitHub does not redirect Pages paths, so
  this was the one deliberate move and there is no second one. The previous base,
  **`https://mikesailab.com/cronsole-registry/`** (`michaelschecht/cronsole-registry`), is an
  **archived, frozen snapshot — no longer updated**, kept up only so pre-2026-10-23 opted-in installs
  do not 404. Nothing publishes to it, nothing checks it, nothing new links to it; an install still
  pointing there should **update `TEMPLATE_REGISTRY_URL`**. (This supersedes the 2026-09-09 rule
  that kept the registry on the personal account and split human links from machine reads across
  two hosts — with one host, there is no choice to get wrong.)
- **Core vs extended**: `catalogSync` auto-syncs only `core: true`, marks those rows `managed` and
  prunes managed rows outside the core set (guarded against an empty core). Imported and
  saved-as-template rows are `managed: false` and never pruned.
- **Pack membership is declared, never derived** — `buildRegistry` throws on an unknown or duplicated
  id. Packs may overlap; every template belongs to at least one (a test asserts it).
- **A template family and the connector path that applies it ship in the same change**, or the
  templates are a promise the Apply button breaks.
- A template is target-agnostic and compiled at apply time; a declared-but-uncompiled
  `compatibleTargets` entry is the honest "copy to set up manually" path, never a silent failure.
- **On a hosted agent target a template is a prompt *plus a grant*, and the grant is a reference.**
  `agentTools` (its own `Template` column — not a second meaning for `nativeJob`, not a corner of
  `parameters`) holds `[{ type, name?, preset? }]` and **the two missing fields are the rule**: the
  registry schema reads no `url` and no `headers`, at the parse *and* at the export, so a published
  template can never carry a bearer token and no reader downstream (row, export, archive, log line,
  MCP response) is one forgotten `delete` from publishing one — `toToolSummary` / `readAllowlist`'s
  rule one layer up. The grant is not separable from the prompt: an agent told to email a digest
  with no `mcp_server` finishes `completed` and mails nothing, which no status can show. `preset`
  names a **saved server on the applying user's own connection**, may carry a `{{placeholder}}` so
  the choice can be a parameter, and resolves through the connector's one `resolveToolPresets` — an
  unsaved name is refused **with the list**, never passed through. And because reach is the
  consequential half of an autonomous task, **the Apply screen states the grant before the button**,
  not after.

---

## 10. Coding standards

- **TypeScript strict** everywhere on the JS side; no `any` without a comment justifying it.
- **Validate at boundaries** with Zod. Trust internal code.
- **Async/await only** (Node and C# `async Task`). Prisma transactions for multi-step atomic writes.
- Index every `WHERE` / `JOIN` / `ORDER BY` column.
- **Commits:** imperative subject, conventional prefix (`feat:`, `fix:`, `chore:`, `docs:`,
  `refactor:`, `test:`).
- **Never commit:** `.env*`, `node_modules/`, `dist/`, `build/`, `bin/`, `obj/`, `.venv/`, `*.msi`.

---

## 11. Workflow

1. **Session start:** this file (`AGENTS.md`) + [`docs/ROADMAP.md`](docs/ROADMAP.md).
2. **Non-trivial change:** keep a task list; mark items in-progress/completed as you go.
3. **Material design decision:** update `ROADMAP.md` (and the relevant doc) *first*, then implement.
4. **External library question:** `context7` before writing.
5. **Setup or runtime failure** (won't build, boot, connect, authenticate): check
   [`docs/troubleshooting/README.md`](docs/troubleshooting/README.md) **first**, then run `/doctor`.
   Add a new entry in the same change — the bar is *"it cost you time"*, and a wrong turn is worth
   logging even when the fix was small.
6. **PR / large diff:** run `code-reviewer` before declaring done.
7. **Every change updates the records — in the same change** (§11a). Run **`/sync-surfaces`**.

### 11a. Mirror surfaces — update them in the same change

Every record below **describes** Cronsole rather than implementing it, so **none of them breaks
loudly when it drifts.** The suite stays green and the drift surfaces later as an agent — or you in
three weeks — confidently doing the wrong thing.

| You changed… | Also update, same change |
|---|---|
| A backend route an MCP tool maps to | `mcp-server/src/tools.ts` + `client.ts`; the tool tables in [`mcp-server/README.md`](mcp-server/README.md) **and** [`MCP_Server_Guide.md`](https://cronsole.ai-automation-tools.dev/docs/mcp-server.html) |
| Added / removed / renamed an MCP tool, or its params | Both tool tables above + the tool list in [`docs/mcp-server.md`](docs/mcp-server.md) + [`skills/cronsole/SKILL.md`](skills/cronsole/SKILL.md) › "The two AI surfaces" + the tiers and prompt sets in [`prompts/mcp-server/`](prompts/mcp-server/README.md) |
| An MCP env var, or how it's read | [`mcp-server/.env.example`](mcp-server/.env.example) + the config table in **both** READMEs + [`docs/mcp-server.md`](docs/mcp-server.md) |
| A new invariant or architectural rule | §9 here + the invariants table in `SKILL.md` (rationale → [`DESIGN_NOTES.md`](docs/DESIGN_NOTES.md)) |
| **Anything that took real digging** | [`troubleshooting/README.md`](docs/troubleshooting/README.md) **and** the traps table in `SKILL.md` |
| The catalog (`bundled.ts`, `packs.ts`) | `npm run registry:build` and **commit `registry/`** — merging to `main` publishes it (`publish-registry.yml`), and the daily **Registry drift** check reddens if that ever stops working |
| A capability or claim the public gallery states | [`registry-site/index.html`](registry-site/README.md) — merging to `main` publishes it in the same job as the registry (`publish-registry.yml`), and **Front door drift** checks the served page daily |
| A field on a probe or action shape | The gallery's renderer — a *partial* reading is worse than raw JSON; absent and malformed are different facts |
| A new platform / connector / catalog rule | §9 here + `SKILL.md` + the relevant `skills/cronsole/references/*.md` |
| **A new source on the Sources tab** | Its own page on the docs site (`registry-site/docs/<source>.html`, copied from a sibling; the sidebar, pagers and Sources overview table in every page), registered in `SOURCE_DOCS` (`frontend/src/data/docs.ts`) and in `SOURCE_PAGES` (`sourceGuides.test.ts`) so the card carries its **Read: using X** link. The guide opens with **🎯 Best for**, **🧰 Capabilities at a glance** (the standard rows, in order) and **🚫 When to use something else** ([Adding a source › The source's guide](docs/contributing/Adding_A_Source.md#the-sources-guide)). `docsLinks.test.ts` pins the count to the number of sources and `sourceGuides.test.ts` pins the layout (it reads the rendered pages), so this one **fails loudly** — the only mirror surface that does |
| **A source's capability** (a verb gained or refused, a new setting, a changed requirement) | That source's **🧰 Capabilities at a glance** row, and its **🎯 Best for** table if the change makes it the right home for a new kind of job. The test checks the table's shape, never whether a ✅ is still true |
| Renamed or removed a doc heading the app deep-links to | The matching `HelpTopic.doc` / `more` anchor in [`frontend/src/data/help.ts`](frontend/src/data/help.ts) (`docsLinks.test.ts` catches this) |
| A new user-facing control worth explaining | A topic in `help.ts` **and** the guide section it links to — the doc comes first |
| **Any user-visible change** | [`docs/CHANGELOG.md`](docs/CHANGELOG.md), under the right `[Unreleased]` heading, dated |
| Anything shipped, or scope moved | [`docs/ROADMAP.md`](docs/ROADMAP.md), dated |

**The check, every change:** *would an agent reading only the skill now be wrong? Does the wrapper
still describe the API it wraps?*

Two asymmetries: **the repo wins** — when the skill and a doc disagree, fix the skill; and
**`mcp-server/` owns no logic** — if syncing it tempts you to add behavior there, that behavior
belongs in a backend route.

**Published surfaces are mirror surfaces too, and they stay wrong after a green build and a clean
push**: the hosted registry and the gallery page are read by *other people's machines*. **Both
publish on merge, in one job, to one repo, and are checked daily** — `publish-registry.yml` writes
`ai-automation-tools/cronsole-site` (one job, because two jobs pushing the same branch race);
`registry-drift.yml` + `frontdoor-drift.yml` check it. `pwsh scripts/publish-registry.ps1` is the
manual path: it **refuses any branch that is not up-to-date `main`**, always clones fresh into
`%TEMP%`, and refuses any target but the org repo. Both paths replace `templates/` + `packs/`
wholesale and exclude `README.md` and `CNAME`, which the public repo owns. `CNAME` is
infrastructure, not content: it decides which domain a Pages repo answers on — and that domain is
now the registry base — so publishing **fails** when the target has none.

`check-frontdoor-published.mjs` compares sha256 over the served page bytes, **LF-normalized**: a
CRLF working tree makes the same commit pass on Linux and fail on Windows, and makes a manual publish
copy different bytes than CI
([#69](docs/troubleshooting/README.md#69-a-published-page-check-reports-both-hosts-stale-and-they-are-not)).
`registry-site/**` is pinned `text eol=lf` for the same reason `registry/**` is. **Retired on
2026-10-23, never publish to or check them:** `cronsole.mikesailab.com` (`michaelschecht/cronsole-site`,
now a redirect) and `mikesailab.com/cronsole-registry/` (`michaelschecht/cronsole-registry`, an
archived frozen snapshot).

---

### 11b. Docs site — the user guides live on the site, not in the repo

The user guides are one HTML page each in **`registry-site/docs/`**, served at
**<https://cronsole.ai-automation-tools.dev/docs/>** (org playbook: `org-docs/Docs/Playbooks/docs-site.md`;
format: the `docs-site` skill). They moved out of `docs/user-guides/` on 2026-12-08 and the
Markdown copies are **deleted**: one copy, or the two drift within a week. Project docs (README,
this file, roadmap, changelog, design notes, ADRs, troubleshooting) stay in the repo, and the
docs sidebar links out to them. The pages are edited **by hand** now; never re-run the converter
over them. Same repo as the app, so a docs change rides in the same PR (no site pair).

**A change needs a docs update when** it adds or changes behaviour a user can see; fixes a bug
a page describes, works around or lists as a limit; adds, renames or removes a setting, `.env`
variable, file location, command, shortcut, menu item or API/MCP tool; or changes the security
model. Refactors, tests and changes no user can notice need none.

| Page (`registry-site/docs/…`) | Covers |
|:---|:---|
| `agent-setup.html` | The Windows agent: install, register, run, verify, troubleshoot |
| `ui-guide.html` | Every dashboard screen: task cards and views, editing, templates, Tools, Sources, status, in-app help |
| `sources.html` | The sources overview: every source in one table, choosing which you see, quick links |
| `windows-task-scheduler.html` · `cronsole-native.html` · `claude-code.html` · `gemini-triggers.html` · `github-actions.html` · `vercel-cron.html` · `n8n.html` | One per source; each opens with **Best for**, **Capabilities at a glance**, **When to use something else** |
| `mcp-server.html` | The MCP server: tools, wiring, tokens, config (the tool tables also live in `mcp-server/README.md`) |
| `backup-restore.html` · `remote-access.html` · `phone-shortcuts.html` | Backup and restore; the opt-in proxy; run-one-task phone shortcuts |

**How:** edit the HTML. A new `h2`/`h3` needs an `id`, `tabindex="-1"` and an entry in the
page's outline; a new page goes in **every** page's sidebar (`grep -c data-page registry-site/docs/*.html`
gives the same count for all), in its neighbours' pagers, and as a card on `index.html`. A heading id
is the heading text lowercased, punctuation dropped, spaces to hyphens (no emoji). `docsLinks.test.ts`
checks every in-app link against the real ids. **Publishing:** `publish-registry.yml` mirrors
`docs/` and `fonts/` with the homepage (workflow changes wait for the owner). **Every PR body has a
`Docs site:` line:** `same PR` or `no change` with the reason.

## 12. Open questions

Tracked in **Open decisions** in [`docs/ROADMAP.md`](docs/ROADMAP.md) — keep them there, not here.

---

*Condensed 2026-08-17 from a 601-line original, preserved verbatim at
[`docs/DESIGN_NOTES.md`](docs/DESIGN_NOTES.md). No rule was dropped; the reasoning behind each moved
there. When a rule changes, update it here — updating the long form is optional.*

## Claude Code only

### 8. Commands

- **`/doctor`**: stale processes, agent connectivity, `CRONSOLE_TOKEN`. Run it before debugging your
  own code.
- **`/sync-surfaces`**: the §11a drift check, mechanized. Run it before committing anything
  non-trivial.

Both live in [`.claude/commands/`](.claude/commands/), alongside the three in-repo subagents in
`.claude/agents/` and the `release-engineering` skill in `.claude/skills/` (`api-architect` is at user scope).

#### 8a. Project-local `.claude/`

Only `agents/`, `commands/`, and `skills/` are tracked — `.gitignore` denies `/.claude/*` and
re-includes those three, so per-machine noise (`settings.local.json`, `temp/`, IDE state) can never be
committed by accident. `.claude/skills/cronsole` is a per-machine **junction** to the tracked
[`skills/cronsole/`](skills/README.md), created by `scripts/setup-skill-links.ps1` (run once per fresh
clone). **Always edit `skills/cronsole/`, never through the link**, and give each linked skill a
`/.claude/skills/<name>/` line in `.gitignore` or git follows the junction and commits the content
twice. **A dangling junction is not an error, it is an absence** — Claude Code loads no skill and says
nothing.
