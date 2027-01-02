# Cronsole

Agent instructions for Cronsole: one dashboard over Windows Task Scheduler, Cronsole-native jobs,
Claude Code scheduled tasks, Gemini Triggers, n8n, GitHub Actions and Vercel Cron. Every agent CLI
reads this file; Claude-only notes are at the end. It overrides the workspace hub where they conflict.
Section numbers skip on purpose: code, docs and `/sync-surfaces` cite §8, §8a, §9, §10, §11a, §11b.

- **Ship:** work on `mike_desktop`, PR into `main`. Local-first: there is no hosted instance.
- **Move the clone only with** `scripts/startup-task/Migrate-RepoFolder.ps1`. The `\Cronsole-Stack\`
  tasks, the published agent and the `.claude\skills\cronsole` junction hold the absolute path, and
  all three fail silently after a manual move.

| For | Read |
|:---|:---|
| What to work on; open decisions | [`docs/ROADMAP.md`](docs/ROADMAP.md) |
| Every invariant in full, by area | [`docs/INVARIANTS.md`](docs/INVARIANTS.md) |
| Why a rule exists | [`docs/DESIGN_NOTES.md`](docs/DESIGN_NOTES.md), [`docs/adr/`](docs/adr/README.md) |
| Symptom → cause → fix | [Troubleshooting page](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html) |
| Mental model, traps, routing | the `cronsole` skill ([`skills/cronsole/`](skills/README.md)) |

## Commands

```powershell
cd backend;    npm test; npm run test:integration   # integration runs against the real Postgres
cd frontend;   npm run lint; npm test; npm run build # build also scans the bundle for secrets
cd mcp-server; npm test; npm run typecheck; npm run build
dotnet test agent/Cronsole.Agent.Tests
node scripts/check-doc-links.mjs                    # every markdown link and heading anchor
cd backend; npm run registry:build   # after a catalog edit (commit registry/); connectpack:build after connect-pack/
```

## What runs stale

Most "impossible" behaviour is a stale process, not your code:

- **The backend**: a host Node process under `cronsole.ps1` (`CronsoleRestart` restarts it; a
  container only under `--profile docker`, where it is a built image that needs `up --build`). Under `cronsole mode built` (marker `.cronsole-built`)
  it runs `dist/` and does not hot-reload; `cronsole status` says when source is newer.
- **The published agent** (`agent/publish/`) and **`mcp-server/dist/`**.
- **`frontend/dist/`** while the proxy runs; `cronsole up` never rebuilds it
  (`node scripts/check-dist-fresh.mjs`).
- **The database schema**: an unapplied migration 500s every route of a feature while the schema, the
  client and every test agree (`node scripts/check-migrations-applied.mjs`,
  [#81](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#81)).

After a pull: `cronsole update` (`-NoRestart` builds only; the agent rebuilds only elevated), then `/doctor`.

## 8. Skills, subagents, MCP

- Start with the `cronsole` skill. When it and a doc disagree, the doc wins: fix the skill.
- Sourced here, edited here: `skills/cronsole`, `skills/source-doctor`, `skills/cronsole-windows-jobs`
  (helpers tested by `scripts/test-skill-scripts.ps1`), `skills/cronsole-claude-routines`, and
  `.claude/skills/release-engineering`. Subagents in `.claude/agents/`: `native-agent-engineer`
  (anything under `agent/`), `template-curator`, `test-engineer`. Dev-tooling MCP servers: whatever
  `.mcp.json.example` seeds (`.mcp.json` is gitignored).
- **The `cronsole` MCP server** needs a built `dist/`, a running backend and `CRONSOLE_TOKEN` in the
  environment the host launched from (a fresh terminal on Windows). Without the token the server
  refuses to start, so its tools are missing rather than erroring
  ([#8](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html#8)).
- **`mcp-server/` owns no logic**; new behaviour is a backend route. Two separate switches:
  `CRONSOLE_MCP_ALLOW_DESTRUCTIVE` gates only `delete_task` and `delete_template`, which are absent
  from `tools/list` when it is off. `CRONSOLE_MCP_READONLY` registers only `READ_ONLY_TOOLS`
  (`tools.ts`), wins over the gate, and turns on for any value that is not clearly off, so a new
  tool is hidden in read-only mode until listed there. No bulk verbs over MCP: friction scales with
  blast radius and MCP has no typed confirmation. The MCP tests stub HTTP and cannot prove the
  wrapper matches the API: hand-drive a tool after changing a route it wraps.

## 9. Invariants

Full rules and incident links: [`docs/INVARIANTS.md`](docs/INVARIANTS.md), same headings. Read an
area's section before changing its code, and its reason in `DESIGN_NOTES.md` before removing a rule.
A new rule goes in that file; this list gets a line only for a new area. The principle: a confident
lie is the worst failure. Refuse with a reason; absence of evidence is `unknown`.

- **Schedules & data model.** Store and pass 5-field cron in UTC; convert only at the browser edge
  (`utils/timezone.ts`); `shiftCronToUtc` is the one server-side conversion. A refused conversion
  states its reason. `PlatformConnection.config` is encrypted and never logged decrypted.
- **Removal, export & archives.** No MCP verb destroys an artifact on the machine (checked in the
  route). The pre-delete archive throws and aborts the delete. Every artifact written needs a reader.
- **Connectors.** Platform logic lives only in a `PlatformConnector`. `unsupportedVerbs` (cannot)
  answers 400, never 502. A tracked refresh never clears an exclusion; `partial` retires nothing; only
  `complete` lets an empty listing retire rows. Health is evidence, side-effect-free, derived live.
  Native jobs: `EXEC` children get `childEnv()`, never `process.env`; a job stores `${secret.NAME}`,
  never a value, and no route returns a secret; one `buildNativeJob`/`validateJob`; admin work is a
  Task Scheduler task, never a native job.
- **Agent ↔ server protocol.** The agent dials out and never binds. Writes are HMAC-signed,
  length-prefixed fields; a wire change bumps the version at both ends and regenerates both suites'
  golden vectors. No file-write verb. An unelevated view never retires a row. `\Microsoft\`
  definition writes are refused in backend and agent. Only the agent is elevated. `up` is never a restart.
- **Frontend.** Dark is the default. Colour is a role token from `index.css`, never a raw palette
  class; `:root` equals `.dark`. Filter state is one `TaskFilters` in the URL. A judgement
  (`isSystem`, health, deletability) is the server's. Every page passes a <375px check.
- **Tools tab, bulk & reporting.** Cross-task routes live on `/api/tools`. Bulk reports per item;
  past 25 tasks the confirm costs a typed count. `ExecutionLog` holds runs Cronsole performed; a
  platform's own history is a live read, never summed with it. Diagnostics report, never repair.
- **Security.** `VITE_*` is public. Loopback unless `BIND_HOST`; known hosts only (`config/hosts.ts`).
  One account-creation path (`/api/auth/setup`). `checkToken` is the one auth door and resolves the
  `User` row. No inline script in `index.html`. `exec` has no shell. A tracked `.env*` is allowlisted.
- **Template catalog.** Never hand-edit `registry/` (content-addressed, LF). The base URL is frozen
  at `https://cronsole.ai-automation-tools.dev/`. A template's grant names a saved preset, never a
  URL or header, and the Apply screen states it before the button.

## 10. Coding standards

Zod at boundaries; Prisma transactions for multi-step writes; index every `WHERE`/`JOIN`/`ORDER BY`
column; pin base images, never `:latest`; conventional-commit prefixes (`feat:`, `fix:`, `docs:` …).
Never commit `.env*` (only the allowlisted examples), `*.msi`, `bin/`, `obj/`, `dist/`.

## 11. Workflow

- A design decision updates `docs/ROADMAP.md` (and the relevant doc) before the code.
- A setup or runtime failure: the [Troubleshooting page](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html) first, then `/doctor`; what cost you
  time gets an entry, by hand in `registry-site/docs/troubleshooting.html`.
- Run `/sync-surfaces` (or follow `.claude/commands/sync-surfaces.md`) before committing.

### 11a. Mirror surfaces

These describe Cronsole and fail no test when they drift. Update them in the same change.

| You changed | Also update |
|:---|:---|
| A route an MCP tool wraps; a tool or its params | `tools.ts` + `client.ts`; the tool tables in `mcp-server/README.md`, `docs/mcp-server.md` and `registry-site/docs/mcp-server.html`; `SKILL.md` › "The two AI surfaces"; `prompts/mcp-server/` |
| An MCP env var | `mcp-server/.env.example` + the config tables in both READMEs and `docs/mcp-server.md` |
| An invariant | `docs/INVARIANTS.md`, a §9 line if it is a new area, `SKILL.md`'s table; the reason in `DESIGN_NOTES.md` |
| Anything that took real digging | `registry-site/docs/troubleshooting.html` + `SKILL.md` › Traps |
| The catalog (`bundled.ts`, `packs.ts`) | `npm run registry:build`, commit `registry/` |
| A claim the public gallery makes; a probe or action field | `registry-site/index.html` and its renderer (a partial reading is worse than raw JSON) |
| A new source | `registry-site/docs/<source>.html`, `SOURCE_DOCS` (`frontend/src/data/docs.ts`), `SOURCE_PAGES` (tests fail if missed); [Adding a source](docs/contributing/Adding_A_Source.md) |
| A source's capability | That page's *Capabilities at a glance* row (the test checks shape, not truth) |
| A doc heading the app deep-links to; a new control worth explaining | `HelpTopic` in `frontend/src/data/help.ts` (`docsLinks.test.ts` catches broken anchors) |
| Any user-visible change; anything shipped | `docs/CHANGELOG.md` `[Unreleased]`; `docs/ROADMAP.md`, dated |

Merging to `main` publishes registry, gallery and docs to `ai-automation-tools/cronsole-site`
(`publish-registry.yml`), checked daily by *Registry drift* and *Front door drift*. Manual path and
its rules: `skills/cronsole/references/workflows.md` › Publish the sites. Never publish to or check
the retired `cronsole.mikesailab.com` or `mikesailab.com/cronsole-registry/`.

### 11b. Docs site

User guides are hand-edited HTML in `registry-site/docs/` (`cronsole.ai-automation-tools.dev/docs/`),
changed in the same PR as the code; no Markdown guide goes back in `docs/`, and never re-run the
converter over them. A page changes when a change alters what a user sees, fixes a bug a page
describes, touches a setting, `.env` variable, file location, command, shortcut, menu item or
API/MCP tool, or changes the security model.

| Page | Covers |
|:---|:---|
| `agent-setup.html` · `ui-guide.html` | The Windows agent · every dashboard screen |
| `sources.html` + one page per source | Overview; each source's *Best for*, *Capabilities*, *When to use something else* |
| `mcp-server.html` | MCP tools, wiring, tokens, config |
| `backup-restore.html` · `remote-access.html` · `phone-shortcuts.html` | As named |
| `troubleshooting.html` | Symptom → cause → fix; each entry's `id` is its number (`#23`, `#20a`) and is never renumbered. A new entry takes the next number, a *Quick lookup* row and an outline entry |

Layout rules: the `docs-site` skill. A new heading needs an `id` (text lowercased, punctuation
dropped, spaces to hyphens), `tabindex="-1"` and an outline entry; a new page goes in every page's
sidebar (`grep -c data-page registry-site/docs/*.html` agrees), its neighbours' pagers and a card on
`index.html`. Every PR body has a `Docs site:` line: `same PR`, or `no change` and why.

## Claude Code only

`/doctor` (stale processes, agent connectivity, `CRONSOLE_TOKEN`) before debugging your own code;
`/sync-surfaces` (the §11a check) before committing. Both are in `.claude/commands/`.

#### 8a. Project-local `.claude/`

Only `agents/`, `commands/` and `skills/` are tracked. `.claude/skills/cronsole` is a junction to
`skills/cronsole/` made by `scripts/setup-skill-links.ps1` (once per clone): edit the tracked folder,
never through the link, and give each linked skill a `/.claude/skills/<name>/` line in `.gitignore`.
A dangling junction loads nothing and says nothing.
