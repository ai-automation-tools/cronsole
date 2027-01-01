<a id="docs-top"></a>

<h1 align="center">📚 Cronsole Documentation</h1>

<p align="center">
  <em>Everything you need to install, configure, use, and extend Cronsole.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/audience-users_&_builders-8B5CF6?style=for-the-badge" alt="Audience">
  <a href="ROADMAP.md"><img src="https://img.shields.io/badge/plan-ROADMAP-2ea44f?style=for-the-badge" alt="Roadmap"></a>
  <a href="../README.md"><img src="https://img.shields.io/badge/↩-repository_root-6B7280?style=for-the-badge" alt="Repo Root"></a>
</p>

---

This is the home for all Cronsole documentation. Every folder below has its own `README.md`
that explains what's inside and links to the individual documents.

## 🧭 Start here

**Want to see it first?** [**▶️ Open the live demo**](https://cronsole-demo.ai-automation-tools.dev/) — the real dashboard with
invented data, no install and no backend. Nothing there is connected, so nothing there can be
changed; it is for looking at the thing before deciding to run it.

New to Cronsole? Follow this path in order:

1. [**⬇️ Install**](install/README.md) — get the stack running (Windows, macOS, or clone-the-repo).
2. [**⚙️ Configure**](setup/README.md) — environment variables, backend connection, agent pairing.
3. [**🖥️ Use the dashboard**](https://cronsole.ai-automation-tools.dev/docs/ui-guide.html) — views, categories, templates, Run Now. Per-source detail lives in [**🔌 Sources**](https://cronsole.ai-automation-tools.dev/docs/sources.html).
4. [**🤖 Run the Windows agent**](https://cronsole.ai-automation-tools.dev/docs/agent-setup.html) — install, register, verify, troubleshoot.

## 🚀 Guides

| Folder | What's inside |
|:---|:---|
| [**⬇️ install/**](install/README.md) | Install Cronsole — Windows, macOS, and clone-the-repo paths. |
| [**⚙️ setup/**](setup/README.md) | Configure it — environment variables, Docker vs. manual, agent pairing. |
| [**🔌 Sources**](https://cronsole.ai-automation-tools.dev/docs/sources.html) | Every source Cronsole supports in one table, each linking to its own guide. |
| [**🖥️ Docs site**](https://cronsole.ai-automation-tools.dev/docs/) | Use it — dashboard walkthrough, the Windows agent guide, the [MCP server](https://cronsole.ai-automation-tools.dev/docs/mcp-server.html) (drive Cronsole from Claude/Codex/Cursor), [remote access](https://cronsole.ai-automation-tools.dev/docs/remote-access.html) so you can reach your own instance from your phone, and [phone shortcuts](https://cronsole.ai-automation-tools.dev/docs/phone-shortcuts.html) that run one task from your home screen. |
| [**💬 prompts/**](../prompts/README.md) | Talk to it — copy-paste prompts for driving Cronsole in natural language, grouped by what you're doing: [scheduled scripts](../prompts/mcp-server/windows-tasks.md), [headless coding-agent runs](../prompts/mcp-server/ai-agent-jobs.md), [HTTP and script jobs](../prompts/mcp-server/native-tasks.md), [Claude scheduled tasks](../prompts/mcp-server/claude-routines.md), audits, cleanup — plus the `cronsole` skill and the REST API. |
| [**🧯 troubleshooting/**](https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html) | Fix it — symptom → cause → fix for problems we've actually hit. |
| [**🛠️ contributing/**](contributing/README.md) | Extend it — how to add a source (a new scheduler) as a connector: which shape it is, the contract, the build order, and which existing connector to copy. |
| [**🧪 testing/**](testing/README.md) | Verify it — functional, integration, regression, and UAT: what to test, what covers it today, and how to run it. Includes copy-pasteable [manual runbooks](testing/manual-testing/README.md) for what no suite can prove (real Task Scheduler, agent resilience, security at rest). |

## 🧰 Reference & building blocks

| Folder | What's inside |
|:---|:---|
| [**📄 reports/**](reports/README.md) | Task templates (the two-tier catalog and the Registry v1 schema) and worked API examples. |
| [**🧭 diagrams/**](diagrams/README.md) | The source data-flow diagram the [homepage](https://cronsole.ai-automation-tools.dev/#sec-flow) shows: platforms → connectors → sync → PostgreSQL → dashboard, plus the native scheduler; and how templates reach you from Cronsole's catalog and the other repos' catalogs the gallery lists. Interactive, every node linked to its code, and drift-checked in CI. |
| [**🔌 mcp-server.md**](mcp-server.md) | The MCP server on one page: entry file, stdio transport, install line, env vars, and every tool with a one-line purpose (the two gated delete tools marked). |
| [**🧠 adr/**](adr/README.md) | Architecture decision records — the template registry, the four native job types, and per-job secrets. Each dated, and kept as written once it ships. |
| [**🛠️ agent-tools/**](agent-tools/README.md) | The AI tooling Cronsole is built with — MCP servers, CLIs, and subagents. |
| [**🧠 skills/**](../skills/README.md) | The Cronsole Agent Skill — architecture, invariants, and traps, so an AI agent knows the system before it edits it. |
| [**🌐 resources/**](resources/README.md) | Curated external links — native scheduler UIs and reference repos/sites. |

## 🗺️ Planning

| Doc | What's inside |
|:---|:---|
| [**📊 FEATURES.md**](FEATURES.md) | What Cronsole does once your tasks are in it, capability by capability. |
| [**📍 STATUS.md**](STATUS.md) | What works today, which platforms it runs on, and what isn't built yet. |
| [**🛡️ TRUST.md**](TRUST.md) | What the elevated agent can and cannot do, stated as the complete verb list rather than a summary — plus a removal sequence, including the part `docker compose down -v` does not do. |
| [**🔒 PRIVACY.md**](PRIVACY.md) | Which outbound connections exist, when, and to where. A default install initiates none; this is how to check that. |
| [**🗺️ ROADMAP.md**](ROADMAP.md) | The living plan — what's shipped and what's next (P0 → P3), plus open decisions. |
| [**❓ OPEN-QUESTIONS.md**](OPEN-QUESTIONS.md) | Decisions waiting on the owner. |
| [**🔗 UPSTREAMS.md**](UPSTREAMS.md) | Every external platform, library and host Cronsole depends on, what the code assumes about each, and when that was last checked. |
| [**🛡️ INVARIANTS.md**](INVARIANTS.md) | Every rule the code must keep, by area, with its edge cases and incident links. `AGENTS.md` §9 is the one-line-per-area index. |
| [**🧠 DESIGN_NOTES.md**](DESIGN_NOTES.md) | The reasoning archive — the long-form arguments, failures and wrong turns behind every invariant in [`INVARIANTS.md`](INVARIANTS.md). Read it before arguing with a rule, or removing one. |

> [!NOTE]
> Two folders here are **local-only and not tracked in git**, so they will be absent from a fresh
> clone. `docs/archive/` holds the engineering specs, research and historical phase plans.
> `docs/local/` holds how *one particular machine* is deployed — hostnames, device names, and the
> settings in force. Anything in `docs/local/` that would help a stranger belongs in
> [the docs site](https://cronsole.ai-automation-tools.dev/docs/) (`registry-site/docs/`) instead, which is tracked.

## 📂 Related

| Location | What's inside |
|:---|:---|
| [**📝 CHANGELOG.md**](CHANGELOG.md) | Notable changes to the repository. |
| [**🔧 scripts/**](../scripts/README.md) | Operational scripts — including the logon auto-start launcher. |
| [**📋 CONTRIBUTING.md**](../CONTRIBUTING.md) | Local setup, validation commands, and PR expectations. |
| [**🤖 AGENTS.md**](../AGENTS.md) | Project conventions and instructions for every coding agent. [`CLAUDE.md`](../AGENTS.md) imports it and adds the Claude Code commands. |

<p align="right">(<a href="#docs-top">back to top</a>)</p>

---

<p align="center">
  <a href="../README.md">Repository Root</a> ·
  <a href="ROADMAP.md">Roadmap</a> ·
  <a href="install/README.md">Install</a> ·
  <a href="https://cronsole.ai-automation-tools.dev/docs/">User Guides</a> ·
  <a href="../prompts/README.md">Prompts</a> ·
  <a href="testing/README.md">Testing</a> ·
  <a href="https://cronsole.ai-automation-tools.dev/docs/troubleshooting.html">Troubleshooting</a>
</p>
