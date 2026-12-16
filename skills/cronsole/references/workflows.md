# Workflows

Load when doing one of the common jobs. Each is the *sequence* — the docs have the detail.

## Run the stack

```powershell
pwsh scripts/cronsole.ps1 up        # idempotent — starts anything not running
pwsh scripts/cronsole.ps1 status    # one table, every service + the signal used (default)
pwsh scripts/cronsole.ps1 logs      # tail backend/frontend/launcher
pwsh scripts/cronsole.ps1 down      # stop app tier (leaves the database)
pwsh scripts/cronsole.ps1 down -All # also stop the database container
```

Four pieces: Postgres (Docker), backend + frontend (host Node), agent (host `.exe`).
The script exists so you stop wondering which part is down. **Use it before hand-rolling
docker commands.**

Get a dev token for API work:

```powershell
cd backend
node -r dotenv/config -e "console.log(require('jsonwebtoken').sign({id:'cli_user_placeholder',email:'mike@example.com'}, process.env.JWT_SECRET, {expiresIn:'3650d'}))"
```

A `403` means it was signed with a different secret than the running backend uses — trap #2.

**Prefer the supported path now**: since 2026-08-15 Cronsole issues real API tokens — log in,
then **Settings → Account → API tokens → New token**, name one, pick an expiry, copy it once. Those are **revocable**,
which a hand-signed token is not. The command above is still fine for throwaway local work.
*(`VITE_DEV_TOKEN` used to be suggested here and is gone: Vite inlines `VITE_*` as literals at
build time, so it compiled a valid owner JWT into `dist/` —
[#55](../../../docs/troubleshooting/README.md#55-the-dashboard-is-already-signed-in-on-a-browser-that-never-logged-in).)*

## Add or change a template

```bash
# 1. Edit the SOURCE OF TRUTH (never seed.ts, never registry/)
#    backend/src/catalog/bundled.ts
# 2. Rebuild the generated registry
cd backend && npm run registry:build
# 3. Drift + whole-catalog resolvability guards
npm test
# 4. Commit bundled.ts AND registry/ together — they must stay in lockstep
# 5. Merge to main — the Publish registry + front door workflow mirrors it.
#    Manual path (does NOT regenerate — build first):
pwsh scripts/publish-registry.ps1
```

Decisions to make: **tier** (`core: true` only if it earns a slot in the small built-in set — **10** as of 2026-08-15; check `registry/index.json` rather than this line),
**tags** (free-form, distinct from `category`), and **shell** (keep `exec` no-shell unless it
genuinely needs one). Detail: [templates.md](templates.md).

## Republish the agent (do this after ANY `agent/` change)

The agent **never hot-reloads** — it's a host process running the published exe. Testing an
agent change without republishing means testing the *old* build, which is
[trap #7](../../../docs/troubleshooting/README.md#7-new-agent-command-502-times-out-until-the-agent-is-republished).

**Easy way** (register once, elevated; then no elevation ever again):

```powershell
.\scripts\startup-task\Register-RepublishTask.ps1        # ONE time, Administrator
Start-ScheduledTask -TaskPath '\Cronsole-Stack\' -TaskName 'CronsoleRepublish'   # any prompt
Get-Content "$env:TEMP\cronsole-republish.log" -Tail 20   # it logs — read it
```

**Manual way** — Administrator prompt,
`Get-Process -Name 'Cronsole.Agent','TaskHub.Agent' | Stop-Process -Force` then
`dotnet publish` then `cronsole.ps1 up`. The stop is the step that matters.

**Verify it took.** The published dll must be newer than the newest `.cs`. And
`Get-Process Cronsole.Agent` returning nothing does **not** mean it's down, for **two**
reasons: it runs elevated (invisible to an unelevated shell), and an agent launched before
the 2026-07-31 exe rename is still named **`TaskHub.Agent`** (invisible to that lookup at any
privilege level — [#35a](../../../docs/troubleshooting/README.md#35a-and-the-holder-was-the-agent-itself-running-under-its-pre-rename-name)).
Ask `GET /api/tasks/health` instead; that's authoritative.

## Add a new agent command

The one most likely to waste your afternoon — **two processes must ship together.**

1. Define the command both sides: `noun:verb` type, `{ type, payload }` envelope.
2. Backend: route → connector method → `AgentManager` emit. If it's a **mutating** command,
   it must be **HMAC-signed**; read-only (like `task:export`) needn't be.
3. Agent: add the handler in `agent/src/`.
4. **Republish the agent** — it never hot-reloads. Admin prompt (the exe is locked and runs
   elevated):

```powershell
Get-Process -Name 'Cronsole.Agent','TaskHub.Agent' -ErrorAction SilentlyContinue | Stop-Process -Force
dotnet publish ".\agent\Cronsole.Agent" -c Release -r win-x64 --self-contained false -o ".\agent\publish"
pwsh .\scripts\cronsole.ps1 up
```

5. **Restart the backend too** — host mode (default): `Start-ScheduledTask -TaskPath '\Cronsole-Stack\' -TaskName 'CronsoleRestart'`; Docker mode, where bind-mount edits don't hot-reload: `docker restart taskhub-backend-1`
6. Test: `dotnet test` + backend suites, then hand-verify with the
   [Windows Task Lifecycle runbook](../../../docs/testing/manual-testing/runbooks/Windows_Task_Lifecycle.md).

> Any change to the **signature side** of a signed command (e.g. a new `SignableCommand`
> variant) **must ship with the agent** — a mismatch surfaces as a rejected or timed-out
> command, not a clear error.

## Add a new platform connector

> **Canonical: [`docs/contributing/Adding_A_Source.md`](../../../docs/contributing/Adding_A_Source.md).**
> That doc is public-facing and has the reasoning, the contract and which connector to copy
> (`VercelCronConnector` is the smallest complete observer; `GeminiTriggersConnector` is the one to
> copy for a source you can actually *act* on). What follows is the same order in short
> form — if the two ever disagree, **the doc wins and this list is what gets fixed.**

1. Implement `PlatformConnector` in `backend/src/connectors/<Platform>Connector.ts`.
2. Register in `backend/src/connectors/registry.ts`.
3. **Only implement the optional methods you can honestly do.** Leaving `deleteTask?`
   undefined *is* the design — a stub returning `{ success: true }` converts a missing
   capability into a lie.
4. Add the `PlatformType` enum value (Prisma migration).
5. **Declare `access`** in `PLATFORM_DESCRIPTORS` — `controller` or `observer`. Declared, never
   counted from the cells: a finished read-only connector and one whose write verbs are unbuilt
   produce the same row of refusals, and only one is worth waiting for.
6. **Is your tracked set declared or observed?** If a user names what to watch in the connection
   config (repositories, projects, accounts) rather than by picking folders off a machine,
   implement **`trackedCategories(config)`** — or a plain Sync will filter out everything you just
   read and report success ([#75](../../../docs/troubleshooting/README.md#75-a-github-repository-is-watched-sync-succeeds-and-no-workflows-ever-arrive)).
7. **Say what you looked at.** Return a `SyncOutcome` with `notes` when importing zero can be
   *correct* — otherwise a working sync and a broken one are the same empty screen. Set `partial`
   whenever you saw less than the whole platform (a truncated page, one unreadable source), which
   suppresses retirement for that pass.
   Set `complete` when a *successful* read is always the whole platform (no pagination, failures
   throw or fall back) — otherwise an empty listing never retires anything, and deleting the last
   task on the source leaves every row `ACTIVE`.
8. **Can this platform report run outcomes?** Put `reportsRunResult` in every task's metadata —
   **present-and-`false`**, never absent, because `services/taskHealth.ts` reads an absent key as
   "Cronsole never asked" rather than "the platform has nothing to say". Then give the platform its
   own arm in `scoreTask`. There is deliberately **no fallback arm**: the Windows branch used to be
   the `else`, so every other source read an absent Windows snapshot and was told to *"republish the
   agent"* — advice about a component it does not have. If the platform genuinely publishes no run
   history (Vercel Cron), the honest answer is `unknown` **permanently**, with the reason naming the
   platform. Never score "configured, therefore healthy": *configured* and *working* are different
   claims.
9. **Does the platform store a time zone?** Cronsole stores 5-field UTC, so a platform that keeps
   its own zone (Gemini API Triggers is the first: `{ schedule, time_zone }`) has to be reconciled
   **on the server** — `utils/cron.ts`'s `shiftCronToUtc`, not the browser's `timezone.ts`, because
   a sync, an MCP session and the rail all have to normalize the same schedule identically and none
   of them has a browser. Write `UTC` on everything you create or edit so a round trip is exact;
   normalize on read and keep the platform's original pair in metadata (a shifted field prints what
   it was shifted from); and return **`null` with a reason** for any expression with no honest UTC
   equivalent, never a plausible cron that fires on the wrong day ([#60](../../../docs/troubleshooting/README.md#60-a-schedule-is-stored-78-hours-off-and-the-ui-says-the-timezone-doesnt-matter)).
10. **Wire the frontend, or the source lands nameless.** None of this fails a test on its own — a
   platform missing from these maps renders a grey globe and a raw `SCREAMING_ENUM`, and the suite
   stays green. In `frontend/src/platform.ts`: `platformLabel`, `platformSourceLabel`,
   `sourceDescription`, `platformBadgeClass`, `SOURCE_ICON`, `platformAccent`, and
   **`sourceSetupHint`** (`hasPanel` decides whether the unconnected card offers a *Set up* button or
   a sentence). In `frontend/src/index.css`: an identity pair `--x` / `--x-text` in **all three**
   blocks (`:root`, `.dark`, `.light`) plus `@theme` — then add both to `themeContrast.test.ts`, so
   the palette is **measured, not reviewed**. If the connection is hand-composed, render its panel
   from **both** `ConnectedSourceCard` and `UnconnectedSourceCards` (setting a source up and
   maintaining it later must be one surface), and reuse `sources/ConnectionField` rather than
   growing a third copy of it.
11. **No platform-specific logic outside the connector layer.**
12. **Write the source's own guide** as a docs-site page, `registry-site/docs/<source>.html` (copy a
    sibling; AGENTS.md §11b says what else a new page touches: every sidebar, the pagers, the
    `index.html` card), and register it in `SOURCE_DOCS` (`frontend/src/data/docs.ts`) and
    `SOURCE_PAGES` (`sourceGuides.test.ts`) so its card carries a **Read: using X** link. Add it
    as a row in the Sources overview table (`sources.html`), the one overview of every source.
    `docsLinks.test.ts` asserts the set is **exactly the number of sources on the tab** and that the
    overview links each guide, so an eighth source cannot ship without one; it is the one item on this
    list that fails loudly.
13. **Then the rest of the mirror surfaces, in the same change** (AGENTS.md §11a): a `HelpTopic` in
    `frontend/src/data/help.ts` pointing at **the source's own guide** via `sourceDoc(platform, anchor?)`
    (`docsLinks.test.ts` checks the file and anchor resolve), the `ALL_PLATFORMS` enum and the platform sentences in
    `mcp-server/src/tools.ts`, the `list_tasks` / `list_platforms` rows in **both** MCP tool tables,
    the platform list in AGENTS.md's opening line, and CHANGELOG + ROADMAP.

## Add an API route

1. Route in `backend/src/routes/{tasks,templates,auth}.ts`.
2. **Validate at the boundary with Zod.** Trust internal code.
3. **Scope by `userId`.** Every new route is a fresh chance to leak across tenants.
4. **Add it to the IDOR sweep** (`backend/tests/integration/idor.integration.test.ts`) **in the
   same PR** — reads *and* mutations.
5. Index any new `WHERE`/`JOIN`/`ORDER BY` column.
6. Restart the backend before testing live (`Start-ScheduledTask -TaskPath '\Cronsole-Stack\' -TaskName 'CronsoleRestart'`, or `docker restart taskhub-backend-1` in Docker mode), or you'll debug a stale process.
7. **Does an MCP tool map to this route?** (`/api/tasks`, `/api/tasks/:id/run`, `/api/templates`,
   `/api/templates/:id/apply`, `/api/tasks/preview` — see [Change the MCP server](#change-the-mcp-server).)
   If so, the wrapper and its two tool tables move **in this change**, not later.

## Change the MCP server

`mcp-server/` is a **thin wrapper — it owns no logic.** Every tool is a call to a backend
route, which is what keeps owner scoping, no-shell `exec`, signed agent commands, and
cron→trigger conversion in one tested place. **New behavior means a new backend route**, never
cleverness in the wrapper.

The tools and their routes. **This table is a selection, not the full surface.** Run
`grep -c 'server.registerTool' mcp-server/src/tools.ts` for the count and `mcp-server/README.md`
for the complete table.

> **The number that used to live in this sentence is deliberately gone.** It said *"the 15 tools"*
> until 2026-08-16, was corrected to 29, and by 2026-08-25 was 37 — drifting again inside the very
> paragraph that apologised for drifting. A count in prose has no test and no reader who would
> notice, so the honest form is the command that answers it.

| Tool | Route | |
|:---|:---|:---|
| `list_tasks` | `GET /api/tasks` | |
| `list_templates` | `GET /api/templates` | |
| `list_folders` | `GET /api/tasks/folders` | |
| `get_task_history` | `GET /api/tasks/:id/executions` | |
| `export_task` | `GET /api/tasks/:id/export` | raw bytes — UTF-16 LE + BOM |
| `convert_schedule` | `POST /api/tasks/preview` | |
| `create_task` | `POST /api/tasks` | |
| `create_native_task` | `POST /api/tasks/native` | full job spec, not a command string |
| `create_task_from_template` | `POST /api/templates/:id/apply` | |
| `run_task` | `POST /api/tasks/:id/run` | **200 + `success:false` = ran and failed (a finding); error = could not start** |
| `set_task_status` | `PATCH /api/tasks/:id/status` | reversible → ungated |
| `update_task_schedule` | `PATCH /api/tasks/:id/schedule` | reversible → ungated |
| `update_task_action` | `PATCH /api/tasks/:id/actions` | replaces, doesn't patch |
| `untrack_task` | `POST /api/tasks/:id/untrack` | drops Cronsole's row, **no platform call** → ungated |
| `delete_task` | `DELETE /api/tasks/:id/**native**` | **gated** by `CRONSOLE_MCP_ALLOW_DESTRUCTIVE`; **native-only, 400s every other platform**, and archives the definition + last 20 runs before deleting. *(This row said `/api/tasks/:id` — the UI's route — until 2026-08-16, overstating the blast radius: no MCP verb can destroy a task on the machine.)* |

**The gating rule, if you add more** (settled 2026-07-15): irreversible verbs are gated and
**absent** from `tools/list` when off; reversible ones are not. The gate is an **env var, not a
tool param** — a param is filled in by the model, so it's the caller assuring itself it's sure.
**The route existing is not by itself a reason to expose it.** Still REST-only: template
import/export, save-as-template, sync, agent pairing, **favorites** (`POST` / `DELETE
/api/tasks/:id/favorite`) — a star is a *per-user display preference*, and `compactTask` does not
forward `isFavorite`, so `list_tasks` cannot read one either.

**Adding a tool ships with**: the vitest suite (`src/__tests__/tools.test.ts` — its surface test
pins the exact tool list and will fail, deliberately), both README tool tables, and the skill
(§11a). Run `npm test && npm run typecheck && npm run build` — vitest does **not** typecheck, and
`start` runs `dist/`.

1. Tool registration + Zod input schema → `mcp-server/src/tools.ts`. HTTP + error
   normalization → `client.ts`. Bootstrap → `index.ts`.
2. **stdout is sacred** — it's the JSON-RPC stream. All logging goes to `stderr`
   (`console.error`). A stray `console.log` corrupts the protocol.
3. **Return `isError: true` with a readable reason; never throw.** The model should see
   `Task not found`, not a stack trace. An honest refusal beats a broken task.
4. Update **both** tool tables — [`mcp-server/README.md`](../../../mcp-server/README.md) and
   [`MCP_Server_Guide.md`](https://cronsole.ai-automation-tools.dev/docs/mcp-server.html) — plus the tool
   list in `SKILL.md` › "The two AI surfaces".
5. `npm run build` (tsc → `dist/`). **The host runs `dist/`, not `src/`** — an unbuilt change
   is invisible, and this is a third thing that runs stale.
6. Restart your MCP host to reload the server. `npm run inspect` drives it standalone via the
   MCP Inspector without a host in the way.

## Publish the sites

Merging to `main` does this (`publish-registry.yml`). By hand:

```powershell
pwsh scripts/publish-registry.ps1    # registry/ + registry-site/ → ai-automation-tools/cronsole-site
```

**One host since 2026-10-23.** `cronsole.ai-automation-tools.dev` serves the gallery page and
the registry JSON beside it, and is the frozen `TEMPLATE_REGISTRY_URL`.
`mikesailab.com/cronsole-registry/` is an archived frozen snapshot — never publish there.
There is no `publish-frontdoor.ps1` any more; it was folded into this script.

> **There is no `publish-landing.ps1` and no `landing-site/`.** The separate marketing
> landing page was retired 2026-07-28 and the gallery took over its domain. This block gave
> that command until 2026-07-31 — and a skill is *instructions*, so a stale command here is
> not a stale record, it is an agent running `pwsh` on a file that does not exist.

It always clones fresh into `%TEMP%` and refuses any target but the org repo. It **excludes
`README.md`** and **`CNAME`** (the public repo owns its front page, and CNAME decides which domain
a Pages repo answers on — losing it would take the registry URL down). It does not regenerate the registry: run
`cd backend && npm run registry:build` first if `bundled.ts` changed.

Moved from `AGENTS.md` §11a:

- **One job, one repo.** `publish-registry.yml` publishes the registry and the gallery in one job,
  because two jobs pushing the same branch race; `registry-drift.yml` and `frontdoor-drift.yml` check
  the served copy daily. The manual script **refuses any branch that is not up-to-date `main`**.
- **Both paths replace `templates/` + `packs/` wholesale.** `CNAME` is infrastructure, not content,
  so publishing **fails** when the target has none.
- **`check-frontdoor-published.mjs` compares sha256 over the served bytes, LF-normalized**: a CRLF
  working tree makes the same commit pass on Linux and fail on Windows, and makes a manual publish
  copy different bytes than CI
  ([#69](../../../docs/troubleshooting/README.md#69-a-published-page-check-reports-both-hosts-stale-and-they-are-not)).
  `registry-site/**` is pinned `text eol=lf` for the same reason `registry/**` is.

## Run the tests

```bash
cd backend  && npm test && npm run test:integration   # needs real Postgres
cd ../frontend && npm run lint && npm test
cd ../agent  && dotnet test
cd ../frontend && npm run test:e2e                     # needs a LIVE stack; NOT IN CI
```

**CI runs two of the four specs since 2026-11-11** (`smoke`, `native-job-env`, job `e2e`, fresh
database). `layout.spec.ts` and `mock-agent.spec.ts` are still local-only, so the paragraph below
still applies to them. A spec CI runs must pass with zero tasks in the database.

**Run the E2E suite after any dashboard change, and treat "only half in CI" as a
standing hazard rather than a footnote** (CI runs `smoke`, `native-job-env` and `a11y` since
2026-11-11; `layout` and `mock-agent` still run only here). On 2026-08-16 it was found **100%
broken — 18 of 18 tests failing** — and had been since the 2026-08-15 IA
redesign: one shared helper waited for a heading (`Unified Task Dashboard`) that
the redesign replaced, and three more tests drove the horizontal source *bar*
the rail replaced. Every other suite was green the whole time, because none of
them evaluate CSS or render a real browser. **jsdom does not do media queries**,
so `hidden md:flex` is invisible to the 541 unit tests and they pass whether the
class is right or wrong — the E2E suite is the *only* thing in this repo that
can see a responsive layout.

**Two things the E2E run costs you, both recoverable, neither obvious:**

```powershell
# 1. It takes the REAL Windows agent offline and leaves it there (#37): the mock
#    agent displaces its socket, and the process stays UP while the dashboard
#    says "Offline - Agent not connected". `cronsole.ps1 status` agrees with the
#    lie, because it only checks the process.
Get-Process Cronsole.Agent | Stop-Process -Force
pwsh scripts/cronsole.ps1 up

# 2. It does NOT rebuild frontend/dist, so anything reached through the proxy
#    (Tailscale / Cloudflare) is still on the last build (#53).
cd frontend && npm run build:remote
```

Before a release, also work the [manual runbooks](../../../docs/testing/manual-testing/README.md)
— they cover what no suite can (real COM, agent resilience, security at rest).

## Ship a change

1. **Read `docs/ROADMAP.md`.** A material decision updates it **first**, then you implement.
2. Non-trivial change → track it with a task list.
3. External library → **`context7` before writing**.
4. Write the test with the change. A bug fix ships with a test that failed before it.
5. **Sync the mirror surfaces in this change** — `mcp-server/` and the skill. Neither fails a
   test when it drifts; it just starts lying. See `SKILL.md` › "Keeping the mirror surfaces in
   sync" for which change obligates which surface.
6. Large diff → invoke the **`code-reviewer`** skill before declaring done.
7. Commit: conventional prefix, imperative subject.
8. **End of session:** if a deliverable shipped or scope shifted, update `docs/ROADMAP.md`
   (dated). It is in two parts — **move the shipped line from Part I (open) to Part II
   (completed)**; do not tick it in place, and keep the line short, because the write-up belongs
   in `docs/CHANGELOG.md`. New setup/runtime trap → add to `docs/troubleshooting/README.md`.
