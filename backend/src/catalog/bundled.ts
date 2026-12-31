/**
 * Bundled fallback snapshot of the template catalog, in Registry v1 shape.
 *
 * This is the compiled-in source of truth the seed materializes into the DB and
 * the fallback a future remote-registry source falls back to when the network
 * is down or a fetch fails. It replaces the hand-inlined arrays that used to
 * live in src/seed.ts — content is now data behind a catalog source, not code.
 *
 * Faithfulness rule (step-2 "no behavior change"): every `commandTemplate` and
 * cron here is byte-for-byte identical to the previous seed, and the legacy
 * `tpl_*` IDs are preserved so the DB upsert updates the same rows and existing
 * TemplateFavorite FKs are never orphaned. The on-disk *remote* registry format
 * is JSON; this bundled snapshot is a typed TS module purely so it needs no
 * build-time JSON copy step.
 */

import type { RegistryTemplate } from './schema.js';

// --- Reusable parameter definitions (unchanged from the previous seed). ---
const P = {
  scriptPath: {
    key: 'scriptPath',
    label: 'Script file path',
    type: 'path',
    default: '',
    required: true,
    help: 'Absolute path to the script on the target machine.'
  },
  args: {
    key: 'args',
    label: 'Arguments',
    type: 'text',
    default: '',
    required: false,
    help: 'Optional command-line arguments.'
  },
  inlineCommand: {
    key: 'command',
    label: 'Command',
    type: 'text',
    default: '',
    required: true,
    help: 'The command/code to run inline.'
  },
  exePath: {
    key: 'exePath',
    label: 'Executable path',
    type: 'path',
    default: '',
    required: true,
    help: 'Absolute path to the .exe / binary.'
  },
  url: {
    key: 'url',
    label: 'URL',
    type: 'url',
    default: '',
    required: true,
    help: 'The endpoint to call.'
  },
  method: {
    key: 'method',
    label: 'HTTP method',
    type: 'select',
    options: ['GET', 'POST'],
    default: 'GET',
    required: true,
    help: 'HTTP verb for the request.'
  },
  repoPath: {
    key: 'repoPath',
    label: 'Repository path',
    type: 'path',
    default: '',
    required: true,
    help: 'Absolute path to the local git repository.'
  },
  prompt: {
    key: 'prompt',
    label: 'Prompt',
    type: 'text',
    default: '',
    required: true,
    help: 'The natural-language instruction for the agent.'
  }
};

const sched = (cron: string) => ({ kind: 'schedule' as const, cron });

// =====================================================================
// Tier B — Use-Case Patterns
// =====================================================================
const patterns: RegistryTemplate[] = [
  {
    schemaVersion: '1.0',
    id: 'tpl_daily_database_backup',
    core: true,
    name: 'Daily Database Backup',
    description: 'Back up a PostgreSQL database on a schedule with pg_dump.',
    runtime: 'executable',
    os: 'windows',
    category: 'backup',
    tags: ['windows', 'backup', 'database', 'postgres'],
    icon: 'Database',
    trigger: sched('0 3 * * *'),
    // Redirection needs a shell, so cmd.exe is named explicitly and the whole
    // pg_dump line stays inside one quoted /c argument.
    commandTemplate: 'cmd.exe /c "pg_dump -U {{dbUser}} {{dbName}} > {{backupPath}}"',
    parameters: [
      { key: 'dbUser', label: 'Database user', type: 'text', default: 'postgres', required: true, help: 'The PostgreSQL role to connect as.' },
      { key: 'dbName', label: 'Database name', type: 'text', default: '', required: true, help: 'The database to back up.' },
      { key: 'backupPath', label: 'Backup file path', type: 'path', default: 'C:\\backups\\db.sql', required: true, help: 'Where to write the .sql dump.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_morning_news_digest',
    name: 'Morning News Digest',
    description: 'Summarize top stories from your news sources into a daily digest.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'ai-agent',
    tags: ['ai', 'digest', 'news'],
    icon: 'Newspaper',
    trigger: sched('0 7 * * *'),
    commandTemplate: 'Summarize the top stories from {{feeds}} into a {{length}} digest.',
    parameters: [
      { key: 'feeds', label: 'News sources / feeds', type: 'text', default: '', required: true, help: 'Comma-separated RSS feeds or topics to summarize.' },
      { key: 'length', label: 'Digest length', type: 'select', options: ['short', 'detailed'], default: 'short', required: true, help: 'How long the summary should be.' }
    ],
    compatibleTargets: ['claude-code', 'chatgpt']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_weekly_system_cleanup',
    core: true,
    name: 'Weekly System Cleanup',
    description: 'Delete temporary files on a schedule to reclaim disk space.',
    runtime: 'batch',
    os: 'windows',
    category: 'cleanup',
    tags: ['windows', 'cleanup', 'disk'],
    icon: 'Trash2',
    trigger: sched('0 0 * * 0'),
    commandTemplate: 'cmd.exe /c "del /q /s {{targetPath}}"',
    parameters: [
      { key: 'targetPath', label: 'Path to clean', type: 'path', default: '%temp%\\*', required: true, help: 'Files/glob to delete, e.g. %temp%\\*.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_github_pr_triage',
    name: 'GitHub PR Triage',
    description: 'Triage new pull requests in a repo and label them by content.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['ai', 'github', 'dev'],
    icon: 'GitPullRequest',
    trigger: sched('*/30 * * * *'),
    commandTemplate: 'Triage new pull requests in {{repo}} and label them by content and priority.',
    parameters: [
      { key: 'repo', label: 'Repository', type: 'text', default: '', required: true, help: 'The owner/name of the GitHub repo to triage.' }
    ],
    compatibleTargets: ['claude-code']
  }
];

// =====================================================================
// Developer Pack — dev-workflow use-case patterns (2026-07-13)
// Tagged via the free-form tags model ('dev' on every entry + specifics).
// New entries use the plain-kebab id form per Registry_Schema_v1 §7 (the
// legacy tpl_* form is only for the pre-registry rows).
// =====================================================================
const devPack: RegistryTemplate[] = [
  {
    schemaVersion: '1.0',
    id: 'dev-git-fetch-prune',
    core: true,
    name: 'Git Fetch & Prune',
    description: 'Keep a local repository fresh: fetch all remotes and prune deleted remote branches.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['dev', 'git', 'sync', 'hygiene'],
    icon: 'GitBranch',
    trigger: sched('0 6 * * *'),
    commandTemplate: 'git -C "{{repoPath}}" fetch --all --prune',
    parameters: [P.repoPath],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'dev-git-maintenance',
    name: 'Git Repo Maintenance',
    description: 'Run git maintenance (gc, commit-graph, prefetch) to keep a large repository fast.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['dev', 'git', 'hygiene'],
    icon: 'Wrench',
    trigger: sched('0 2 * * 0'),
    commandTemplate: 'git -C "{{repoPath}}" maintenance run',
    parameters: [P.repoPath],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'dev-git-autocommit-push',
    name: 'Git Auto-Commit & Push',
    description: 'Snapshot a working repository on a schedule: stage everything, commit, and push.',
    runtime: 'powershell',
    os: 'windows',
    category: 'dev-workflow',
    tags: ['dev', 'git', 'backup'],
    icon: 'GitCommitHorizontal',
    trigger: sched('0 18 * * 1-5'),
    commandTemplate:
      'powershell.exe -NoProfile -Command "git -C \'{{repoPath}}\' add -A; git -C \'{{repoPath}}\' commit -m \'{{message}}\'; git -C \'{{repoPath}}\' push"',
    parameters: [
      P.repoPath,
      { key: 'message', label: 'Commit message', type: 'text', default: 'chore: scheduled auto-commit', required: true, help: 'Message used for each scheduled commit. Avoid single quotes.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'dev-npm-outdated-check',
    name: 'Dependency Update Check (npm)',
    description: 'Write an npm outdated report for a project on a schedule.',
    runtime: 'node',
    os: 'windows',
    category: 'dev-workflow',
    tags: ['dev', 'node', 'npm', 'dependencies'],
    icon: 'PackageSearch',
    trigger: sched('0 7 * * 1'),
    commandTemplate: 'cmd.exe /c "cd /d {{projectPath}} && npm outdated > {{reportPath}} 2>&1"',
    parameters: [
      { key: 'projectPath', label: 'Project path', type: 'path', default: '', required: true, help: 'Folder containing package.json (avoid spaces in the path).' },
      { key: 'reportPath', label: 'Report file path', type: 'path', default: 'C:\\reports\\npm-outdated.txt', required: true, help: 'Where to write the outdated report. Note: npm outdated exits non-zero when updates exist, so the run shows as failed exactly when there is something to update.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'dev-npm-nightly-build',
    name: 'Nightly Build (npm)',
    description: 'Run an npm script (build, lint, …) for a project every night and capture the log.',
    runtime: 'node',
    os: 'windows',
    category: 'dev-workflow',
    tags: ['dev', 'node', 'npm', 'build', 'ci'],
    icon: 'Hammer',
    trigger: sched('0 4 * * *'),
    commandTemplate: 'cmd.exe /c "cd /d {{projectPath}} && npm run {{script}} > {{logPath}} 2>&1"',
    parameters: [
      { key: 'projectPath', label: 'Project path', type: 'path', default: '', required: true, help: 'Folder containing package.json (avoid spaces in the path).' },
      { key: 'script', label: 'npm script', type: 'text', default: 'build', required: true, help: 'The package.json script to run, e.g. build or lint.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\nightly-build.log', required: true, help: 'Where to write the build output.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'dev-npm-test-run',
    name: 'Scheduled Test Run (npm)',
    description: 'Run a project test suite on a schedule and capture the log; a red run means failing tests.',
    runtime: 'node',
    os: 'windows',
    category: 'dev-workflow',
    tags: ['dev', 'node', 'npm', 'test', 'ci'],
    icon: 'FlaskConical',
    trigger: sched('0 5 * * *'),
    commandTemplate: 'cmd.exe /c "cd /d {{projectPath}} && npm test > {{logPath}} 2>&1"',
    parameters: [
      { key: 'projectPath', label: 'Project path', type: 'path', default: '', required: true, help: 'Folder containing package.json (avoid spaces in the path).' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\test-run.log', required: true, help: 'Where to write the test output.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'dev-dotnet-build',
    name: '.NET Build',
    description: 'Build a .NET project or solution with the dotnet CLI on a schedule.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['dev', 'dotnet', 'build', 'ci'],
    icon: 'Package',
    trigger: sched('30 4 * * *'),
    commandTemplate: 'dotnet build "{{projectPath}}" {{args}}',
    parameters: [
      { key: 'projectPath', label: 'Project / solution path', type: 'path', default: '', required: true, help: 'Absolute path to the .csproj or .sln.' },
      P.args
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'dev-docker-prune',
    name: 'Docker Cleanup (prune)',
    description: 'Reclaim disk space by pruning unused Docker containers, networks, and images.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'cleanup',
    tags: ['dev', 'docker', 'cleanup', 'disk'],
    icon: 'Trash2',
    trigger: sched('0 1 * * 0'),
    commandTemplate: 'docker system prune -f {{args}}',
    parameters: [
      { key: 'args', label: 'Extra prune flags', type: 'text', default: '', required: false, help: 'Optional extra flags, e.g. --volumes or -a (removes ALL unused images).' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'dev-docker-compose-up',
    name: 'Docker Compose Self-Heal',
    description: 'Re-run docker compose up on an interval so a dev stack restarts itself if it stops (the pattern Cronsole uses for its own stack).',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['dev', 'docker', 'self-heal', 'monitoring'],
    icon: 'RefreshCw',
    trigger: sched('*/10 * * * *'),
    commandTemplate: 'docker compose -f "{{composeFile}}" up -d',
    parameters: [
      { key: 'composeFile', label: 'Compose file path', type: 'path', default: '', required: true, help: 'Absolute path to the docker-compose.yml. up -d is idempotent — running containers are left alone.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'dev-brew-update',
    name: 'Homebrew Update & Upgrade',
    description: 'Refresh Homebrew’s package index and upgrade every outdated formula and cask on a schedule.',
    runtime: 'bash',
    os: 'macos',
    category: 'dev-workflow',
    tags: ['dev', 'macos', 'homebrew', 'package-manager'],
    icon: 'Package',
    trigger: sched('0 5 * * 1'),
    commandTemplate: '/bin/bash -c "brew update && brew upgrade"',
    parameters: [],
    compatibleTargets: ['macos']
  },
  {
    schemaVersion: '1.0',
    id: 'dev-npm-audit-check',
    name: 'Dependency Security Audit (npm)',
    description: 'Write an npm audit report for a project on a schedule, so known vulnerabilities in dependencies surface on a regular cadence rather than only when someone happens to run the command by hand.',
    runtime: 'node',
    os: 'windows',
    category: 'dev-workflow',
    tags: ['dev', 'node', 'npm', 'security'],
    icon: 'ShieldAlert',
    trigger: sched('0 7 * * 3'),
    commandTemplate: 'cmd.exe /c "cd /d {{projectPath}} && npm audit > {{reportPath}} 2>&1"',
    parameters: [
      { key: 'projectPath', label: 'Project path', type: 'path', default: '', required: true, help: 'Folder containing package.json (avoid spaces in the path).' },
      { key: 'reportPath', label: 'Report file path', type: 'path', default: 'C:\\reports\\npm-audit.txt', required: true, help: 'Where to write the audit report. Note: npm audit exits non-zero when vulnerabilities are found, so the run shows as failed exactly when there is something to review.' }
    ],
    compatibleTargets: ['windows']
  }
];

// =====================================================================
// AI Pack (Claude Code + Codex) — ai-agent use-case patterns (2026-07-13)
// Real, *creatable* Windows tasks that run AI coding CLIs unattended, distinct
// from the honest-manual `ai-prompt` link starters below.
//
// Claude Code clears the gate with headless print mode (`claude -p`), permission
// fencing via `--permission-mode dontAsk`, an explicit user-scoped `--allowedTools`
// allowlist, `--bare`, and captured output.
//
// Codex clears the gate with non-interactive mode (`codex exec`), explicit
// no-prompt approval policy (`codex --ask-for-approval never exec ...`), explicit
// sandbox selection, `--ephemeral`, `--color never`, final-message capture via
// `-o`, and full stream capture via PowerShell redirection. The default templates
// stay read-only; the workspace-write template is labeled higher-trust. Verified
// against the installed Codex CLI (`codex exec --help`, v0.144.1) and a live
// read-only smoke run.
//
// Both CLIs are invoked bare, assuming they're on the task user's PATH (as git,
// npm, and docker are). Redirection needs a shell, so PowerShell is named
// explicitly and the multi-word prompt rides as a single-quoted string inside
// the one `-Command` arg.
// =====================================================================
const aiPack: RegistryTemplate[] = [
  {
    schemaVersion: '1.0',
    id: 'ai-claude-headless-run',
    name: 'Claude Code Headless Run',
    description:
      'Run the Claude Code CLI unattended against a repo on a schedule with a fixed prompt. Non-interactive (`-p`), fenced by `--permission-mode dontAsk`, scoped to the tools you list, output captured to a log.',
    runtime: 'powershell',
    os: 'windows',
    category: 'ai-agent',
    tags: ['ai', 'llm', 'cli', 'agents', 'claude-code'],
    icon: 'Bot',
    trigger: sched('0 7 * * *'),
    commandTemplate:
      "powershell.exe -NoProfile -Command \"Set-Location '{{repoPath}}'; claude -p '{{prompt}}' --allowedTools '{{allowedTools}}' --permission-mode dontAsk --max-turns {{maxTurns}} --model {{model}} --bare *> '{{logPath}}'\"",
    parameters: [
      P.repoPath,
      { key: 'prompt', label: 'Prompt', type: 'text', default: '', required: true, help: 'The instruction Claude runs each time. Avoid single quotes (they close the PowerShell string).' },
      { key: 'allowedTools', label: 'Allowed tools', type: 'text', default: 'Read,Grep,Glob', required: true, help: "Comma-separated Claude Code tool allowlist, e.g. Read,Grep,Glob or Bash(git log *),Edit. dontAsk still auto-denies anything not listed. See the Claude Code --allowedTools docs for the exact syntax." },
      { key: 'maxTurns', label: 'Max turns', type: 'text', default: '5', required: true, help: 'Abort the run after this many agentic turns (bounds runtime and cost).' },
      { key: 'model', label: 'Model', type: 'select', options: ['sonnet', 'opus', 'haiku'], default: 'sonnet', required: true, help: 'Claude model alias to run.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\claude-run.log', required: true, help: 'Where the run output (Claude\'s printed result + any errors) is captured.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'ai-claude-repo-digest',
    name: 'Claude Code Repo Digest',
    description:
      'A read-only Claude Code run that summarizes a repository into a Markdown digest on a schedule (e.g. weekly). Tools are locked to read/search only; the printed digest is written to a report file.',
    runtime: 'powershell',
    os: 'windows',
    category: 'ai-agent',
    tags: ['ai', 'llm', 'cli', 'agents', 'claude-code', 'report'],
    icon: 'ScrollText',
    trigger: sched('0 7 * * 1'),
    commandTemplate:
      "powershell.exe -NoProfile -Command \"Set-Location '{{repoPath}}'; claude -p '{{prompt}}' --allowedTools 'Read,Grep,Glob' --permission-mode dontAsk --max-turns {{maxTurns}} --model {{model}} --bare *> '{{reportPath}}'\"",
    parameters: [
      P.repoPath,
      { key: 'prompt', label: 'Digest prompt', type: 'text', default: 'Summarize the notable changes, open TODOs, and anything that looks risky in this repository into a concise Markdown digest.', required: true, help: 'What to summarize. Read-only tools only — avoid single quotes.' },
      { key: 'maxTurns', label: 'Max turns', type: 'text', default: '8', required: true, help: 'Abort the run after this many agentic turns.' },
      { key: 'model', label: 'Model', type: 'select', options: ['sonnet', 'opus', 'haiku'], default: 'sonnet', required: true, help: 'Claude model alias to run.' },
      { key: 'reportPath', label: 'Report file path', type: 'path', default: 'C:\\reports\\repo-digest.md', required: true, help: 'Where the Markdown digest is written.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'ai-claude-autofix-commit',
    name: 'Claude Code Auto-Fix & Commit',
    description:
      'Higher-trust: let Claude Code edit a repo and commit on a schedule. Still fenced by `--permission-mode dontAsk` — only the edit/git tools you list are pre-approved. Scope `--allowedTools` narrowly and review the log/commits.',
    runtime: 'powershell',
    os: 'windows',
    category: 'ai-agent',
    tags: ['ai', 'llm', 'cli', 'agents', 'claude-code', 'git'],
    icon: 'GitPullRequestArrow',
    trigger: sched('0 3 * * *'),
    commandTemplate:
      "powershell.exe -NoProfile -Command \"Set-Location '{{repoPath}}'; claude -p '{{prompt}}' --allowedTools '{{allowedTools}}' --permission-mode dontAsk --max-turns {{maxTurns}} --model {{model}} --bare *> '{{logPath}}'\"",
    parameters: [
      P.repoPath,
      { key: 'prompt', label: 'Prompt', type: 'text', default: '', required: true, help: 'The task Claude performs, e.g. "Fix lint errors and commit". Avoid single quotes.' },
      { key: 'allowedTools', label: 'Allowed tools', type: 'text', default: 'Read,Edit,Write,Grep,Glob,Bash(git add *),Bash(git commit *),Bash(git status *),Bash(git diff *)', required: true, help: 'Edit + scoped git tools pre-approved for the run. Keep Bash scoped (e.g. Bash(git commit *)), never a bare Bash. dontAsk auto-denies anything not listed.' },
      { key: 'maxTurns', label: 'Max turns', type: 'text', default: '10', required: true, help: 'Abort the run after this many agentic turns.' },
      { key: 'model', label: 'Model', type: 'select', options: ['sonnet', 'opus', 'haiku'], default: 'sonnet', required: true, help: 'Claude model alias to run.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\claude-autofix.log', required: true, help: 'Where the run output is captured for review.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'ai-claude-log-cleanup',
    name: 'Claude Code Log Cleanup',
    description:
      'Housekeeping companion for the scheduled Claude runs: delete run logs/digests older than a cutoff so they do not pile up. Read-nothing, deletes only matching files in one folder.',
    runtime: 'powershell',
    os: 'windows',
    category: 'cleanup',
    tags: ['ai', 'cli', 'agents', 'cleanup', 'logs'],
    icon: 'Trash2',
    trigger: sched('0 2 * * 0'),
    commandTemplate:
      "powershell.exe -NoProfile -Command \"Get-ChildItem -Path '{{logDir}}' -Filter '{{filter}}' -File | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-{{days}}) } | Remove-Item -Force\"",
    parameters: [
      { key: 'logDir', label: 'Log folder', type: 'path', default: 'C:\\logs', required: true, help: 'Folder holding the Claude run logs to prune.' },
      { key: 'filter', label: 'File filter', type: 'text', default: 'claude-*.log', required: true, help: 'Which files to consider, e.g. claude-*.log or *.md.' },
      { key: 'days', label: 'Keep for (days)', type: 'text', default: '14', required: true, help: 'Delete matching files older than this many days.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'ai-codex-headless-run',
    name: 'Codex Headless Run',
    description:
      'Run Codex CLI non-interactively against a repo on a schedule with a fixed prompt. Uses `codex exec`, no approval prompts, an explicit sandbox, an ephemeral session, and captured output.',
    runtime: 'powershell',
    os: 'windows',
    category: 'ai-agent',
    tags: ['ai', 'llm', 'cli', 'agents', 'codex'],
    icon: 'Bot',
    trigger: sched('0 7 * * *'),
    commandTemplate:
      "powershell.exe -NoProfile -Command \"codex --ask-for-approval never exec --sandbox {{sandbox}} --ephemeral --color never -C '{{repoPath}}' -o '{{outputPath}}' '{{prompt}}' *> '{{logPath}}'\"",
    parameters: [
      P.repoPath,
      { key: 'prompt', label: 'Prompt', type: 'text', default: '', required: true, help: 'The instruction Codex runs each time. Avoid single quotes (they close the PowerShell string).' },
      { key: 'sandbox', label: 'Sandbox', type: 'select', options: ['read-only', 'workspace-write'], default: 'read-only', required: true, help: 'Least privilege for the run. read-only is safest; workspace-write allows Codex to edit files inside the repo.' },
      { key: 'outputPath', label: 'Final output path', type: 'path', default: 'C:\\reports\\codex-output.md', required: true, help: 'Where Codex writes the final agent message via --output-last-message.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\codex-run.log', required: true, help: 'Where the full non-interactive run stream is captured for review.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'ai-codex-repo-digest',
    name: 'Codex Repo Digest',
    description:
      'A read-only Codex run that summarizes a repository into a Markdown digest on a schedule. The final digest and full run stream are captured separately.',
    runtime: 'powershell',
    os: 'windows',
    category: 'ai-agent',
    tags: ['ai', 'llm', 'cli', 'agents', 'codex', 'report'],
    icon: 'ScrollText',
    trigger: sched('0 7 * * 1'),
    commandTemplate:
      "powershell.exe -NoProfile -Command \"codex --ask-for-approval never exec --sandbox read-only --ephemeral --color never -C '{{repoPath}}' -o '{{reportPath}}' '{{prompt}}' *> '{{logPath}}'\"",
    parameters: [
      P.repoPath,
      { key: 'prompt', label: 'Digest prompt', type: 'text', default: 'Summarize the notable changes, open TODOs, and anything that looks risky in this repository into a concise Markdown digest.', required: true, help: 'What to summarize. This template runs Codex in a read-only sandbox. Avoid single quotes.' },
      { key: 'reportPath', label: 'Report file path', type: 'path', default: 'C:\\reports\\codex-repo-digest.md', required: true, help: 'Where the Markdown digest is written.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\codex-repo-digest.log', required: true, help: 'Where the full run stream is captured for review.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'ai-codex-autofix-workspace',
    name: 'Codex Auto-Fix Workspace',
    description:
      'Higher-trust: let Codex edit a repository on a schedule. Runs non-interactively with no approval prompts but stays inside the workspace-write sandbox; review the diff and logs before pushing.',
    runtime: 'powershell',
    os: 'windows',
    category: 'ai-agent',
    tags: ['ai', 'llm', 'cli', 'agents', 'codex', 'git'],
    icon: 'GitPullRequestArrow',
    trigger: sched('0 3 * * *'),
    commandTemplate:
      "powershell.exe -NoProfile -Command \"codex --ask-for-approval never exec --sandbox workspace-write --ephemeral --color never -C '{{repoPath}}' -o '{{summaryPath}}' '{{prompt}}' *> '{{logPath}}'\"",
    parameters: [
      P.repoPath,
      { key: 'prompt', label: 'Prompt', type: 'text', default: 'Fix straightforward lint, formatting, or test failures in this repository. Keep changes small and summarize every file changed.', required: true, help: 'The task Codex performs. It may edit files inside the repo. Avoid single quotes.' },
      { key: 'summaryPath', label: 'Summary file path', type: 'path', default: 'C:\\reports\\codex-autofix-summary.md', required: true, help: 'Where Codex writes the final summary.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\codex-autofix.log', required: true, help: 'Where the full run stream is captured for review.' }
    ],
    compatibleTargets: ['windows']
  }
];

// =====================================================================
// Tier A — Script Starters (isStarter = true)
// =====================================================================
const starters: RegistryTemplate[] = [
  // ---- Windows ----
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_powershell_script',
    core: true,
    name: 'PowerShell Script',
    description: 'Run a .ps1 PowerShell script file on a schedule.',
    runtime: 'powershell',
    os: 'windows',
    category: 'other',
    tags: ['windows', 'script', 'powershell'],
    icon: 'Terminal',
    isStarter: true,
    trigger: sched('0 9 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -ExecutionPolicy Bypass -File "{{scriptPath}}"',
    parameters: [P.scriptPath],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_powershell_inline',
    name: 'PowerShell Inline Command',
    description: 'Run an inline PowerShell command without a script file.',
    runtime: 'powershell',
    os: 'windows',
    category: 'other',
    tags: ['windows', 'powershell'],
    icon: 'Terminal',
    isStarter: true,
    trigger: sched('0 * * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "{{command}}"',
    parameters: [P.inlineCommand],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_batch_script',
    name: 'Batch / CMD Script',
    description: 'Run a .bat or .cmd batch file via cmd.exe.',
    runtime: 'batch',
    os: 'windows',
    category: 'other',
    tags: ['windows', 'batch', 'script'],
    icon: 'SquareTerminal',
    isStarter: true,
    trigger: sched('0 0 * * *'),
    commandTemplate: 'cmd.exe /c "{{scriptPath}}"',
    parameters: [P.scriptPath],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_python_windows',
    name: 'Python Script (Windows)',
    description: 'Run a Python script with the Windows python interpreter.',
    runtime: 'python',
    os: 'windows',
    category: 'other',
    tags: ['windows', 'python', 'script'],
    icon: 'FileCode',
    isStarter: true,
    trigger: sched('0 8 * * *'),
    commandTemplate: 'python "{{scriptPath}}" {{args}}',
    parameters: [P.scriptPath, P.args],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_node_windows',
    name: 'Node.js Script (Windows)',
    description: 'Run a Node.js script with node on Windows.',
    runtime: 'node',
    os: 'windows',
    category: 'other',
    tags: ['windows', 'node', 'script'],
    icon: 'Hexagon',
    isStarter: true,
    trigger: sched('*/30 * * * *'),
    commandTemplate: 'node "{{scriptPath}}" {{args}}',
    parameters: [P.scriptPath, P.args],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_run_exe',
    name: 'Run a Program / .exe',
    description: 'Launch an executable or binary directly on a schedule.',
    runtime: 'executable',
    os: 'windows',
    category: 'other',
    tags: ['windows', 'executable'],
    icon: 'AppWindow',
    isStarter: true,
    trigger: sched('0 7 * * 1'),
    commandTemplate: '"{{exePath}}" {{args}}',
    parameters: [P.exePath, P.args],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_webhook_windows',
    core: true,
    name: 'Webhook / HTTP Ping (Windows)',
    description: 'Call a URL on a schedule using Invoke-WebRequest.',
    runtime: 'http',
    os: 'windows',
    category: 'monitoring',
    tags: ['windows', 'http', 'monitoring', 'webhook'],
    icon: 'Globe',
    isStarter: true,
    trigger: sched('*/15 * * * *'),
    // -UseBasicParsing is mandatory, not stylistic: without it Windows PowerShell
    // 5.1 parses the response with the Internet Explorer engine, which Windows 11
    // no longer ships. The call then dies on a NullReferenceException — and under
    // Task Scheduler it hangs indefinitely instead of exiting, so the default
    // */15 trigger would strand a powershell.exe every 15 minutes. -NoProfile
    // keeps an unattended run independent of the user's profile.
    commandTemplate:
      'powershell.exe -NoProfile -Command "Invoke-WebRequest -Uri \'{{url}}\' -Method {{method}} -UseBasicParsing"',
    parameters: [P.url, P.method],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_vbscript',
    name: 'VBScript (legacy)',
    description: 'Run a legacy .vbs script via cscript.',
    runtime: 'vbscript',
    os: 'windows',
    category: 'other',
    tags: ['windows', 'vbscript', 'legacy'],
    icon: 'FileCode',
    isStarter: true,
    trigger: sched('0 6 * * *'),
    commandTemplate: 'cscript //nologo "{{scriptPath}}"',
    parameters: [P.scriptPath],
    compatibleTargets: ['windows']
  },

  // ---- macOS (catalog-only until the macOS agent ships) ----
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_zsh_script',
    name: 'Shell Script (zsh)',
    description: 'Run a shell script with zsh, the macOS default shell.',
    runtime: 'zsh',
    os: 'macos',
    category: 'other',
    tags: ['macos', 'shell', 'zsh'],
    icon: 'Terminal',
    isStarter: true,
    trigger: sched('0 9 * * *'),
    commandTemplate: '/bin/zsh "{{scriptPath}}" {{args}}',
    parameters: [P.scriptPath, P.args],
    compatibleTargets: ['macos']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_bash_script',
    name: 'Shell Script (bash)',
    description: 'Run a shell script with bash on macOS or Linux.',
    runtime: 'bash',
    os: 'macos',
    category: 'other',
    tags: ['macos', 'shell', 'bash'],
    icon: 'Terminal',
    isStarter: true,
    trigger: sched('0 9 * * *'),
    commandTemplate: '/bin/bash "{{scriptPath}}" {{args}}',
    parameters: [P.scriptPath, P.args],
    compatibleTargets: ['macos']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_python_macos',
    name: 'Python Script (macOS)',
    description: 'Run a Python script with python3 on macOS.',
    runtime: 'python',
    os: 'macos',
    category: 'other',
    tags: ['macos', 'python', 'script'],
    icon: 'FileCode',
    isStarter: true,
    trigger: sched('0 8 * * *'),
    commandTemplate: 'python3 "{{scriptPath}}" {{args}}',
    parameters: [P.scriptPath, P.args],
    compatibleTargets: ['macos']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_node_macos',
    name: 'Node.js Script (macOS)',
    description: 'Run a Node.js script with node on macOS.',
    runtime: 'node',
    os: 'macos',
    category: 'other',
    tags: ['macos', 'node', 'script'],
    icon: 'Hexagon',
    isStarter: true,
    trigger: sched('*/30 * * * *'),
    commandTemplate: 'node "{{scriptPath}}" {{args}}',
    parameters: [P.scriptPath, P.args],
    compatibleTargets: ['macos']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_applescript',
    name: 'AppleScript',
    description: 'Run an AppleScript file via osascript.',
    runtime: 'applescript',
    os: 'macos',
    category: 'other',
    tags: ['macos', 'applescript'],
    icon: 'Apple',
    isStarter: true,
    trigger: sched('0 18 * * *'),
    commandTemplate: 'osascript "{{scriptPath}}"',
    parameters: [P.scriptPath],
    compatibleTargets: ['macos']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_shell_inline_macos',
    name: 'Inline Shell Command (macOS)',
    description: 'Run an inline shell command via zsh.',
    runtime: 'zsh',
    os: 'macos',
    category: 'other',
    tags: ['macos', 'shell'],
    icon: 'Terminal',
    isStarter: true,
    trigger: sched('0 * * * *'),
    commandTemplate: '/bin/zsh -c "{{command}}"',
    parameters: [P.inlineCommand],
    compatibleTargets: ['macos']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_webhook_macos',
    name: 'Webhook / HTTP Ping (macOS)',
    description: 'Call a URL on a schedule using curl.',
    runtime: 'http',
    os: 'macos',
    category: 'monitoring',
    tags: ['macos', 'http', 'monitoring', 'webhook'],
    icon: 'Globe',
    isStarter: true,
    trigger: sched('*/15 * * * *'),
    commandTemplate: 'curl -fsS -X {{method}} "{{url}}"',
    parameters: [P.method, P.url],
    compatibleTargets: ['macos']
  },

  // ---- Cross-platform / platform-native ----
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_python_cross',
    name: 'Python Script (cross-platform)',
    description: 'Run a Python script on Windows or macOS (interpreter resolved at apply-time).',
    runtime: 'python',
    os: 'cross-platform',
    category: 'other',
    tags: ['python', 'script'],
    icon: 'FileCode',
    isStarter: true,
    trigger: sched('0 8 * * *'),
    commandTemplate: 'python "{{scriptPath}}" {{args}}',
    parameters: [P.scriptPath, P.args],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_node_cross',
    name: 'Node.js Script (cross-platform)',
    description: 'Run a Node.js script on Windows or macOS.',
    runtime: 'node',
    os: 'cross-platform',
    category: 'other',
    tags: ['node', 'script'],
    icon: 'Hexagon',
    isStarter: true,
    trigger: sched('0 8 * * *'),
    commandTemplate: 'node "{{scriptPath}}" {{args}}',
    parameters: [P.scriptPath, P.args],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_git_sync',
    name: 'Git Pull / Repo Sync',
    description: 'Pull the latest commits for a local git repository on a schedule.',
    runtime: 'bash',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['git', 'dev', 'sync'],
    icon: 'GitBranch',
    isStarter: true,
    trigger: sched('0 */6 * * *'),
    commandTemplate: 'git -C "{{repoPath}}" pull',
    parameters: [P.repoPath],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_claude_routine',
    name: 'Claude Code Scheduled Task',
    description: 'Run a natural-language prompt as a Claude Code scheduled task.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'ai-agent',
    tags: ['ai', 'claude-code'],
    icon: 'Sparkles',
    isStarter: true,
    trigger: sched('0 7 * * *'),
    commandTemplate: '{{prompt}}',
    parameters: [P.prompt],
    compatibleTargets: ['claude-code']
  },
  {
    schemaVersion: '1.0',
    id: 'tpl_starter_chatgpt_link',
    name: 'ChatGPT Automation (link)',
    description: 'Quick-link to create a ChatGPT automation (no public API — opens native UI).',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'ai-agent',
    tags: ['ai', 'chatgpt'],
    icon: 'MessageSquare',
    isStarter: true,
    trigger: sched('0 9 * * *'),
    commandTemplate: '{{prompt}}',
    parameters: [P.prompt],
    compatibleTargets: ['chatgpt']
  }
];

// =====================================================================
// Extended Pack — gallery-only templates (2026-07-14)
// These are deliberately NOT `core`, so they are NOT auto-synced into a fresh
// install's DB; they live in the registry/gallery and a user imports the ones
// they want (see catalogSync core-only filter + ROADMAP "Template gallery site
// + selective-import distribution"). All are Windows-creatable — either a
// structured no-shell exec or an explicit `powershell.exe -Command "…"` /
// `cmd.exe /c` opt-in — honest about targets, and covered by the whole-catalog
// resolvability sweep. Every placeholder sits inside a quoted/composite token
// (never a bare multi-arg slot), so each value stays exactly one argument.
// =====================================================================
const extendedPack: RegistryTemplate[] = [
  {
    schemaVersion: '1.0',
    id: 'bkp-folder-zip',
    name: 'Backup Folder to Zip',
    description: 'Compress a folder into a .zip archive on a schedule.',
    runtime: 'powershell',
    os: 'windows',
    category: 'backup',
    tags: ['backup', 'windows', 'archive', 'zip'],
    icon: 'Archive',
    trigger: sched('0 2 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Compress-Archive -Path \'{{sourcePath}}\' -DestinationPath \'{{destZip}}\' -Force"',
    parameters: [
      { key: 'sourcePath', label: 'Folder to back up', type: 'path', default: '', required: true, help: 'Folder (or glob) to compress. Avoid single quotes in the path.' },
      { key: 'destZip', label: 'Destination .zip', type: 'path', default: 'C:\\backups\\backup.zip', required: true, help: 'Where to write the archive. -Force overwrites an existing file.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'bkp-robocopy-mirror',
    name: 'Mirror Folder (robocopy)',
    description: 'Mirror a directory to a backup location with robocopy /MIR.',
    runtime: 'executable',
    os: 'windows',
    category: 'backup',
    tags: ['backup', 'windows', 'robocopy', 'sync'],
    icon: 'FolderSync',
    trigger: sched('0 1 * * *'),
    commandTemplate: 'robocopy "{{sourceDir}}" "{{destDir}}" /MIR /R:2 /W:5',
    parameters: [
      { key: 'sourceDir', label: 'Source folder', type: 'path', default: '', required: true, help: 'The directory to mirror from.' },
      { key: 'destDir', label: 'Destination folder', type: 'path', default: 'C:\\backups\\mirror', required: true, help: 'The backup directory. /MIR makes it match the source exactly (deletes extras).' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'cln-old-files',
    name: 'Delete Files Older Than N Days',
    description: 'Prune files in a folder that are older than a cutoff, to reclaim disk.',
    runtime: 'powershell',
    os: 'windows',
    category: 'cleanup',
    tags: ['cleanup', 'windows', 'disk', 'logs'],
    icon: 'CalendarX',
    trigger: sched('0 4 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-ChildItem -Path \'{{targetDir}}\' -Recurse -File | Where-Object LastWriteTime -lt (Get-Date).AddDays(-{{days}}) | Remove-Item -Force"',
    parameters: [
      { key: 'targetDir', label: 'Folder to prune', type: 'path', default: '', required: true, help: 'Directory whose old files are deleted (recursively).' },
      { key: 'days', label: 'Older than (days)', type: 'text', default: '30', required: true, help: 'Delete files last modified more than this many days ago.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'cln-recycle-bin',
    name: 'Empty Recycle Bin',
    description: 'Empty the Windows Recycle Bin on a schedule.',
    runtime: 'powershell',
    os: 'windows',
    category: 'cleanup',
    tags: ['cleanup', 'windows', 'disk'],
    icon: 'Trash2',
    trigger: sched('0 5 * * 0'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Clear-RecycleBin -Force -ErrorAction SilentlyContinue"',
    parameters: [],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-restart-service',
    name: 'Restart a Windows Service',
    description: 'Restart a Windows service on a schedule (e.g. to recover a flaky one).',
    runtime: 'powershell',
    os: 'windows',
    category: 'system',
    tags: ['system', 'windows', 'service'],
    icon: 'RefreshCw',
    trigger: sched('0 3 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Restart-Service -Name \'{{serviceName}}\' -Force"',
    parameters: [
      { key: 'serviceName', label: 'Service name', type: 'text', default: '', required: true, help: 'The service short name (Get-Service to list). Runs elevated for most services.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-flush-dns',
    name: 'Flush DNS Cache',
    description: 'Clear the Windows DNS resolver cache.',
    runtime: 'executable',
    os: 'windows',
    category: 'system',
    tags: ['system', 'windows', 'network', 'dns'],
    icon: 'Network',
    trigger: sched('0 6 * * *'),
    commandTemplate: 'ipconfig /flushdns',
    parameters: [],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-update-scan',
    name: 'Trigger Windows Update Scan',
    description: 'Kick off a Windows Update detection scan on a schedule.',
    runtime: 'executable',
    os: 'windows',
    category: 'system',
    tags: ['system', 'windows', 'updates'],
    icon: 'DownloadCloud',
    trigger: sched('0 7 * * *'),
    commandTemplate: 'usoclient StartScan',
    parameters: [],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-battery-report',
    name: 'Generate Battery Report',
    description: 'Write a laptop battery health report to an HTML file.',
    runtime: 'executable',
    os: 'windows',
    category: 'system',
    tags: ['system', 'windows', 'power', 'report'],
    icon: 'BatteryCharging',
    trigger: sched('0 8 * * 1'),
    commandTemplate: 'powercfg /batteryreport /output "{{outFile}}"',
    parameters: [
      { key: 'outFile', label: 'Report output path', type: 'path', default: 'C:\\reports\\battery-report.html', required: true, help: 'Where to write the battery report (.html).' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'ntf-slack-webhook',
    name: 'Slack Webhook Message',
    description: 'Post a scheduled message to a Slack channel through an Incoming Webhook URL.',
    runtime: 'powershell',
    os: 'windows',
    category: 'notification',
    tags: ['notification', 'windows', 'slack', 'webhook'],
    icon: 'MessageSquare',
    trigger: sched('0 9 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Invoke-RestMethod -Uri \'{{webhookUrl}}\' -Method Post -ContentType \'application/json\' -Body (@{ text = \'{{message}}\' } | ConvertTo-Json)"',
    parameters: [
      { key: 'webhookUrl', label: 'Slack webhook URL', type: 'url', default: '', required: true, help: 'Create one from Slack: Apps -> Incoming Webhooks -> Add New Webhook, then copy the URL for the channel.' },
      { key: 'message', label: 'Message', type: 'text', default: 'Cronsole scheduled heartbeat', required: true, help: 'The text to post. Avoid single quotes (they close the PowerShell string).' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-disk-report',
    name: 'Log Disk Usage',
    description: 'Append free/used disk space for every drive to a log file.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'disk', 'report'],
    icon: 'HardDrive',
    trigger: sched('0 * * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-PSDrive -PSProvider FileSystem | Select-Object Name, Used, Free | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\disk.log', required: true, help: 'Where to append the disk snapshot.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-ping-host',
    name: 'Ping Host & Log',
    description: 'Check whether a host is reachable and append the result to a log.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'network', 'uptime'],
    icon: 'Activity',
    trigger: sched('*/15 * * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Test-Connection -ComputerName \'{{host}}\' -Count 2 | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'host', label: 'Host / IP', type: 'text', default: '', required: true, help: 'The hostname or IP to ping.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\ping.log', required: true, help: 'Where to append the ping result.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-service-health',
    name: 'Log Service Status',
    description: 'Record whether a Windows service is running, on an interval.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'service', 'health'],
    icon: 'HeartPulse',
    trigger: sched('*/30 * * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-Service -Name \'{{serviceName}}\' | Format-Table -AutoSize | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'serviceName', label: 'Service name', type: 'text', default: '', required: true, help: 'The service short name to check.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\service.log', required: true, help: 'Where to append the status.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'data-export-eventlog',
    name: 'Export Windows Event Log',
    description: 'Archive a Windows event log (System, Application, …) to an .evtx file.',
    runtime: 'executable',
    os: 'windows',
    category: 'data-sync',
    tags: ['data', 'windows', 'eventlog', 'archive'],
    icon: 'FileArchive',
    trigger: sched('0 0 * * 0'),
    commandTemplate: 'wevtutil epl "{{logName}}" "{{outFile}}" /ow:true',
    parameters: [
      { key: 'logName', label: 'Event log', type: 'text', default: 'System', required: true, help: 'Log channel to export (System, Application, Security, …).' },
      { key: 'outFile', label: 'Output .evtx path', type: 'path', default: 'C:\\logs\\System.evtx', required: true, help: 'Where to write the exported log. /ow:true overwrites.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'data-rclone-sync',
    name: 'Sync Folder to Cloud (rclone)',
    description: 'Sync a local folder to a configured rclone remote (S3, Drive, B2, …).',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'data-sync',
    tags: ['data', 'sync', 'cloud', 'rclone', 'backup'],
    icon: 'CloudUpload',
    trigger: sched('0 23 * * *'),
    commandTemplate: 'rclone sync "{{source}}" "{{dest}}" --log-file "{{logFile}}"',
    parameters: [
      { key: 'source', label: 'Local source', type: 'text', default: '', required: true, help: 'Local path to sync from. Requires rclone installed + a configured remote.' },
      { key: 'dest', label: 'Remote destination', type: 'text', default: '', required: true, help: 'rclone remote target, e.g. mydrive:backups/photos.' },
      { key: 'logFile', label: 'Log file path', type: 'path', default: 'C:\\logs\\rclone.log', required: true, help: 'Where rclone writes its run log.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'ntf-discord-heartbeat',
    name: 'Discord Webhook Message',
    description: 'Post a scheduled message to a Discord channel via a webhook.',
    runtime: 'powershell',
    os: 'windows',
    category: 'notification',
    tags: ['notification', 'windows', 'discord', 'webhook'],
    icon: 'Bell',
    trigger: sched('0 9 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Invoke-RestMethod -Uri \'{{webhookUrl}}\' -Method Post -ContentType \'application/json\' -Body (@{ content = \'{{message}}\' } | ConvertTo-Json)"',
    parameters: [
      { key: 'webhookUrl', label: 'Discord webhook URL', type: 'url', default: '', required: true, help: 'Channel → Integrations → Webhooks → Copy URL.' },
      { key: 'message', label: 'Message', type: 'text', default: 'Cronsole scheduled heartbeat', required: true, help: 'The text to post. Avoid single quotes (they close the PowerShell string).' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'ntf-log-heartbeat',
    name: 'Heartbeat to Log File',
    description: 'Append a timestamped line to a log — a simple "am I still scheduled?" check.',
    runtime: 'powershell',
    os: 'windows',
    category: 'notification',
    tags: ['notification', 'windows', 'heartbeat', 'logs'],
    icon: 'FileClock',
    trigger: sched('*/10 * * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Add-Content -Path \'{{logPath}}\' -Value (Get-Date)"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\heartbeat.log', required: true, help: 'Where to append the heartbeat timestamp.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'ntf-windows-broadcast-message',
    name: 'Broadcast a Desktop Message (Windows)',
    description: 'Pop up a message on every signed-in session using msg.exe — a local alert that needs no webhook, external service, or account to set up.',
    runtime: 'executable',
    os: 'windows',
    category: 'notification',
    tags: ['notification', 'windows', 'alert', 'local'],
    icon: 'MessageCircleWarning',
    trigger: sched('0 8 * * 1-5'),
    commandTemplate: 'msg * "{{message}}"',
    parameters: [
      { key: 'message', label: 'Message', type: 'text', default: 'Scheduled reminder from Cronsole', required: true, help: 'The text shown in the popup on every signed-in session.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'data-scp-upload',
    name: 'Upload File via SCP',
    description: 'Copy a local file to a remote server over SSH with scp, useful for shipping a report or backup off-box on a schedule.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'data-sync',
    tags: ['data', 'sync', 'ssh', 'scp', 'upload'],
    icon: 'UploadCloud',
    trigger: sched('0 22 * * *'),
    commandTemplate: 'scp "{{localFile}}" "{{remoteTarget}}"',
    parameters: [
      { key: 'localFile', label: 'Local file path', type: 'path', default: '', required: true, help: 'Absolute path to the file to upload.' },
      { key: 'remoteTarget', label: 'Remote destination', type: 'text', default: '', required: true, help: 'SSH destination in user@host:/path form, e.g. deploy@example.com:/backups/. Key-based authentication must already work for this user with no password prompt.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-scheduled-reboot',
    name: 'Scheduled Reboot (Windows)',
    description: 'Restart the machine on a schedule after a warning delay — useful for applying pending updates during a maintenance window. Signs out every session, so schedule it only when no one is expected to be active.',
    runtime: 'executable',
    os: 'windows',
    category: 'system',
    tags: ['system', 'windows', 'reboot', 'maintenance'],
    icon: 'Power',
    trigger: sched('0 4 * * 0'),
    commandTemplate: 'shutdown /r /t {{delaySeconds}} /c "{{comment}}"',
    parameters: [
      { key: 'delaySeconds', label: 'Warning delay (seconds)', type: 'text', default: '60', required: true, help: 'How long signed-in users see the restart warning before it happens.' },
      { key: 'comment', label: 'Restart message', type: 'text', default: 'Scheduled maintenance restart', required: true, help: 'Text shown in the shutdown warning dialog. Avoid quote characters.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'bkp-registry-export',
    name: 'Backup a Registry Key',
    description: 'Export a Windows Registry key to a .reg file on a schedule — a lightweight way to snapshot configuration before it drifts or before a risky change.',
    runtime: 'executable',
    os: 'windows',
    category: 'backup',
    tags: ['backup', 'windows', 'registry'],
    icon: 'Save',
    trigger: sched('0 2 * * 0'),
    commandTemplate: 'reg export "{{keyPath}}" "{{outFile}}" /y',
    parameters: [
      { key: 'keyPath', label: 'Registry key path', type: 'text', default: 'HKLM\\SOFTWARE\\MyApp', required: true, help: 'Full registry path to export, e.g. HKLM\\SOFTWARE\\MyApp.' },
      { key: 'outFile', label: 'Output .reg path', type: 'path', default: 'C:\\backups\\registry-backup.reg', required: true, help: 'Where to write the exported key. /y overwrites an existing file.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'bkp-system-restore-point',
    name: 'Create a System Restore Point',
    description: 'Create a Windows system restore point on a schedule, so there is a rollback point from before the week\u2019s driver and application changes. This snapshots system state, not your files — pair it with a file backup rather than replacing one.',
    runtime: 'powershell',
    os: 'windows',
    category: 'backup',
    tags: ['backup', 'windows', 'restore', 'system'],
    icon: 'History',
    trigger: sched('0 3 * * 1'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Checkpoint-Computer -Description \'{{description}}\' -RestorePointType MODIFY_SETTINGS"',
    parameters: [
      { key: 'description', label: 'Restore point description', type: 'text', default: 'Cronsole scheduled restore point', required: true, help: 'The label shown in System Restore. Avoid single quotes (they close the PowerShell string).' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-defender-scan',
    name: 'Run a Microsoft Defender Scan',
    description: 'Start a Microsoft Defender antivirus scan on a schedule and let the run history record whether it completed. Choose a quick scan for a routine weekly sweep or a full scan when you can spare the machine for an hour.',
    runtime: 'powershell',
    os: 'windows',
    category: 'system',
    tags: ['system', 'windows', 'security', 'antivirus'],
    icon: 'ShieldCheck',
    trigger: sched('0 5 * * 6'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Start-MpScan -ScanType {{scanType}}"',
    parameters: [
      { key: 'scanType', label: 'Scan type', type: 'select', options: ['QuickScan', 'FullScan'], default: 'QuickScan', required: true, help: 'QuickScan checks the places malware usually starts and finishes in minutes; FullScan reads every file and can run for hours.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-log-error-scan',
    name: 'Scan a Log for Errors',
    description: 'Search a log file for a pattern and fail the run when it matches, so a job that writes its problems to a file instead of alerting you still turns into something you can see. Supply the log to read and the text or regular expression that counts as trouble.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'logs', 'alert'],
    icon: 'FileSearch',
    trigger: sched('*/20 * * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "if (Select-String -Path \'{{logPath}}\' -Pattern \'{{pattern}}\' -Quiet) { exit 1 }"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: '', required: true, help: 'The file to search. A wildcard such as C:\\logs\\*.log reads every matching file.' },
      { key: 'pattern', label: 'Pattern that means trouble', type: 'text', default: 'ERROR', required: true, help: 'Text or a regular expression. A match exits non-zero, which Cronsole records as a failed run. Avoid single quotes (they close the PowerShell string).' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-failed-scheduled-tasks',
    name: 'Report Failed Scheduled Tasks',
    description: 'Append every Windows scheduled task whose last run reported a non-zero result to a report file, so a task that has been failing quietly for a week shows up somewhere you read. Supply the file to append the report to.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'scheduler', 'report'],
    icon: 'CalendarClock',
    trigger: sched('0 13 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-ScheduledTask | Get-ScheduledTaskInfo | Where-Object LastTaskResult -ne 0 | Format-Table TaskName, LastRunTime, LastTaskResult | Out-File -Append \'{{reportPath}}\'"',
    parameters: [
      { key: 'reportPath', label: 'Report file path', type: 'path', default: 'C:\\reports\\failed-tasks.txt', required: true, help: 'Where to append the list of failing tasks. Reading every task needs the run to be elevated on most machines.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'ntf-email-alert',
    name: 'Send an Email Alert (SMTP)',
    description: 'Send a scheduled email through an SMTP relay using PowerShell — an alert channel for anyone who wants a message in their inbox rather than a chat webhook.',
    runtime: 'powershell',
    os: 'windows',
    category: 'notification',
    tags: ['notification', 'windows', 'email', 'smtp'],
    icon: 'Mail',
    trigger: sched('0 8 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Send-MailMessage -SmtpServer \'{{smtpServer}}\' -From \'{{fromAddress}}\' -To \'{{toAddress}}\' -Subject \'{{subject}}\' -Body \'{{body}}\'"',
    parameters: [
      { key: 'smtpServer', label: 'SMTP server', type: 'text', default: '', required: true, help: 'Hostname or IP of an SMTP relay that accepts mail from this machine without authentication, such as an internal relay or your mail provider\u2019s relay endpoint.' },
      { key: 'fromAddress', label: 'From address', type: 'text', default: '', required: true, help: 'The address the alert appears to come from.' },
      { key: 'toAddress', label: 'To address', type: 'text', default: '', required: true, help: 'Where to send the alert.' },
      { key: 'subject', label: 'Subject', type: 'text', default: 'Cronsole scheduled alert', required: true, help: 'The email subject line. Avoid single quotes (they close the PowerShell string).' },
      { key: 'body', label: 'Body', type: 'text', default: 'Scheduled alert from Cronsole.', required: true, help: 'The email body text. Avoid single quotes (they close the PowerShell string).' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'ntf-sms-twilio-alert',
    name: 'Send an SMS Alert (Twilio)',
    description: 'Send a scheduled text message through the Twilio API \u2014 an alert channel for anyone who wants a message on their phone rather than a chat webhook or an email.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'notification',
    tags: ['notification', 'sms', 'twilio', 'alert'],
    icon: 'Smartphone',
    trigger: sched('0 8 * * *'),
    commandTemplate: 'curl -fsS -X POST "https://api.twilio.com/2010-04-01/Accounts/{{accountSid}}/Messages.json" -u "{{accountSid}}:{{authToken}}" --data-urlencode "To={{toNumber}}" --data-urlencode "From={{fromNumber}}" --data-urlencode "Body={{message}}"',
    parameters: [
      { key: 'accountSid', label: 'Twilio Account SID', type: 'text', default: '', required: true, help: 'Found on the Twilio Console dashboard.' },
      { key: 'authToken', label: 'Twilio Auth Token', type: 'text', default: '', required: true, help: 'Found on the Twilio Console dashboard. Treat it like a password.' },
      { key: 'fromNumber', label: 'From number', type: 'text', default: '', required: true, help: 'A Twilio phone number on your account, in E.164 format (e.g. +15551234567).' },
      { key: 'toNumber', label: 'To number', type: 'text', default: '', required: true, help: 'The phone number to text, in E.164 format.' },
      { key: 'message', label: 'Message', type: 'text', default: 'Cronsole scheduled alert', required: true, help: 'The SMS body. Keep it short \u2014 long messages are billed as multiple segments.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-certbot-renew',
    name: 'Renew SSL Certificates (Certbot)',
    description: 'Run certbot renew on a schedule so Let\u2019s Encrypt certificates renew themselves before they expire. This renews \u2014 pair it with an expiry check for the alert half.',
    runtime: 'executable',
    os: 'macos',
    category: 'system',
    tags: ['system', 'macos', 'ssl', 'certbot', 'renewal'],
    icon: 'ShieldCheck',
    trigger: sched('0 3 * * *'),
    commandTemplate: 'certbot renew --quiet',
    parameters: [],
    compatibleTargets: ['macos']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-postgres-vacuum',
    name: 'Postgres Vacuum & Analyze',
    description: 'Run VACUUM ANALYZE against a PostgreSQL database on a schedule to reclaim bloat and keep the query planner\u2019s statistics current \u2014 routine maintenance, not a backup.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'system',
    tags: ['system', 'database', 'postgres', 'maintenance'],
    icon: 'Database',
    trigger: sched('0 4 * * 0'),
    commandTemplate: 'psql -U {{dbUser}} -d {{dbName}} -c "VACUUM ANALYZE;"',
    parameters: [
      { key: 'dbUser', label: 'Database user', type: 'text', default: 'postgres', required: true, help: 'The PostgreSQL role to connect as.' },
      { key: 'dbName', label: 'Database name', type: 'text', default: '', required: true, help: 'The database to vacuum.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-top-processes',
    name: 'Log Top Processes by CPU',
    description: 'Append the highest CPU-consuming processes to a log file on an interval, so a machine that suddenly runs hot has a paper trail of what was busy.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'cpu', 'processes'],
    icon: 'Cpu',
    trigger: sched('0 * * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-Process | Sort-Object CPU -Descending | Select-Object -First {{topN}} Name, CPU, WorkingSet | Format-Table -AutoSize | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'topN', label: 'Number of processes', type: 'text', default: '10', required: true, help: 'How many top CPU-consuming processes to record.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\top-processes.log', required: true, help: 'Where to append the process snapshot.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-process-watchdog',
    name: 'Restart a Crashed Process (Windows)',
    description: 'Check whether a named process is running and start it again if it is not \u2014 a lightweight watchdog for an application that is not registered as a Windows service.',
    runtime: 'powershell',
    os: 'windows',
    category: 'system',
    tags: ['system', 'windows', 'process', 'watchdog'],
    icon: 'RefreshCw',
    trigger: sched('*/10 * * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "if (-not (Get-Process -Name \'{{processName}}\' -ErrorAction SilentlyContinue)) { Start-Process -FilePath \'{{exePath}}\' }"',
    parameters: [
      { key: 'processName', label: 'Process name', type: 'text', default: '', required: true, help: 'The process name without .exe, as shown by Get-Process, e.g. notepad.' },
      { key: 'exePath', label: 'Executable path to relaunch', type: 'path', default: '', required: true, help: 'Absolute path to the program to start when the process is not found.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-macos-update-check',
    name: 'Check for macOS Software Updates',
    description: 'List available macOS software updates and write the result to a log file on a schedule, so pending updates show up somewhere you read instead of only in System Settings.',
    runtime: 'bash',
    os: 'macos',
    category: 'system',
    tags: ['system', 'macos', 'updates'],
    icon: 'DownloadCloud',
    trigger: sched('0 7 * * 1'),
    commandTemplate: '/bin/bash -c "softwareupdate -l > {{logPath}} 2>&1"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: '/usr/local/var/log/macos-updates.log', required: true, help: 'Where to write the list of available updates. softwareupdate -l exits non-zero only when the check itself fails, not merely when updates are available.' }
    ],
    compatibleTargets: ['macos']
  },
  {
    schemaVersion: '1.0',
    id: 'data-rsync-folder-sync',
    name: 'Sync Folder with rsync (macOS)',
    description: 'Mirror a local or externally mounted folder to another location with rsync, copying only what changed since the last run instead of the whole folder every time.',
    runtime: 'executable',
    os: 'macos',
    category: 'data-sync',
    tags: ['data', 'macos', 'rsync', 'sync'],
    icon: 'FolderSync',
    trigger: sched('0 23 * * *'),
    commandTemplate: 'rsync -av --delete "{{sourceDir}}/" "{{destDir}}/"',
    parameters: [
      { key: 'sourceDir', label: 'Source folder', type: 'path', default: '', required: true, help: 'The directory to sync from. Its contents are copied, not the folder itself.' },
      { key: 'destDir', label: 'Destination folder', type: 'path', default: '', required: true, help: 'The directory to sync to \u2014 local, an external drive, or a path under a mounted network share. --delete makes it match the source exactly (removes extras).' }
    ],
    compatibleTargets: ['macos']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-installed-software-inventory',
    name: 'Export Installed Software Inventory',
    description: 'Write a list of installed programs and their versions to a CSV file on a schedule, so a software inventory is available for an audit without opening Programs and Features by hand.',
    runtime: 'powershell',
    os: 'windows',
    category: 'system',
    tags: ['system', 'windows', 'inventory', 'audit'],
    icon: 'ClipboardList',
    trigger: sched('0 6 * * 1'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-ItemProperty HKLM:\\Software\\Wow6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*, HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\* -ErrorAction SilentlyContinue | Where-Object DisplayName | Select-Object DisplayName, DisplayVersion, Publisher, InstallDate | Export-Csv -Path \'{{outFile}}\' -NoTypeInformation"',
    parameters: [
      { key: 'outFile', label: 'Output CSV path', type: 'path', default: 'C:\\reports\\installed-software.csv', required: true, help: 'Where to write the inventory. Export-Csv overwrites this file on every run.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-physical-disk-health',
    name: 'Log Physical Disk Health (Windows)',
    description: 'Append each physical disk\u2019s health and operational status to a log file on a schedule, so a drive that starts reporting Warning or Unhealthy leaves a record before it fails outright.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'disk', 'health'],
    icon: 'HardDrive',
    trigger: sched('0 6 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus, OperationalStatus | Format-Table -AutoSize | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\disk-health.log', required: true, help: 'Where to append the disk health snapshot. This reports what Windows already knows about each drive; it is not a full SMART analysis.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-windows-time-resync',
    name: 'Resync Windows Clock',
    description: 'Ask the Windows Time service to resynchronize with its configured time source on a schedule, so a machine that drifts, such as a laptop that sleeps often, keeps its clock accurate for certificates and logins.',
    runtime: 'executable',
    os: 'windows',
    category: 'system',
    tags: ['system', 'windows', 'time', 'ntp'],
    icon: 'Clock',
    trigger: sched('0 */6 * * *'),
    commandTemplate: 'w32tm /resync',
    parameters: [],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-macos-time-machine-status',
    name: 'Log Latest Time Machine Backup (macOS)',
    description: 'Write the location of the most recent Time Machine backup to a log file on a schedule, so a backup disk that quietly stopped being written to shows up as a stale entry instead of going unnoticed.',
    runtime: 'bash',
    os: 'macos',
    category: 'monitoring',
    tags: ['monitoring', 'macos', 'backup', 'time-machine'],
    icon: 'History',
    trigger: sched('0 9 * * *'),
    commandTemplate: '/bin/bash -c "tmutil latestbackup >> {{logPath}} 2>&1"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: '/usr/local/var/log/time-machine.log', required: true, help: 'Where to append the latest backup path. The command fails when no backup exists or the disk is not mounted, which is the signal worth noticing. The job may need Full Disk Access.' }
    ],
    compatibleTargets: ['macos']
  },
  {
    schemaVersion: '1.0',
    id: 'bkp-sqlite-backup',
    name: 'Back Up a SQLite Database',
    description: 'Make a consistent copy of a SQLite database with its built-in backup command on a schedule, which is safe to run while an application is using the database, unlike copying the file directly.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'backup',
    tags: ['backup', 'database', 'sqlite'],
    icon: 'Database',
    trigger: sched('30 2 * * *'),
    commandTemplate: 'sqlite3 {{dbPath}} .backup {{backupPath}}',
    parameters: [
      { key: 'dbPath', label: 'Database file path', type: 'path', default: '', required: true, help: 'Absolute path to the SQLite database file to back up. The sqlite3 command-line tool must be installed and on the PATH.' },
      { key: 'backupPath', label: 'Backup file path', type: 'path', default: '', required: true, help: 'Absolute path of the backup file to write. It is overwritten on every run, so point it at a dated name or rotate it separately if you want history. Avoid spaces in both paths.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'bkp-git-bundle',
    name: 'Back Up a Git Repository as a Bundle',
    description: 'Write a complete, single-file copy of a git repository with all its branches and tags using git bundle on a schedule, so a lost laptop or a force-pushed remote does not take the only copy of your history with it.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'backup',
    tags: ['backup', 'git', 'repository'],
    icon: 'Archive',
    trigger: sched('0 3 * * 0'),
    commandTemplate: 'git -C "{{repoPath}}" bundle create "{{bundlePath}}" --all',
    parameters: [
      P.repoPath,
      { key: 'bundlePath', label: 'Bundle file path', type: 'path', default: '', required: true, help: 'Absolute path of the .bundle file to write, ideally on a different drive or a synced folder. It is overwritten on every run, so rotate it separately if you want history.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-dns-resolution-check',
    name: 'Check DNS Resolution & Log',
    description: 'Resolve a hostname through the machine DNS resolver and append the answer to a log on a schedule. The task fails when the name does not resolve, so a broken resolver or an expired domain shows up as a failed run instead of a mystery later.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'network', 'dns'],
    icon: 'Globe',
    trigger: sched('*/30 * * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Resolve-DnsName \'{{hostname}}\' -ErrorAction Stop | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'hostname', label: 'Hostname', type: 'text', default: '', required: true, help: 'The domain name to resolve, for example example.com. Use one you depend on, such as your own site or API host.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\dns-check.log', required: true, help: 'Where to append each successful answer.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-dism-health-check',
    name: 'Check Windows Component Store Health (DISM)',
    description: 'Run DISM\u2019s quick component store check on a schedule and append the result to a log file, so Windows corruption that would break updates or system repair leaves a record before you need it.',
    runtime: 'powershell',
    os: 'windows',
    category: 'system',
    tags: ['system', 'windows', 'dism', 'health'],
    icon: 'ShieldCheck',
    trigger: sched('0 4 * * 0'),
    commandTemplate: 'powershell.exe -NoProfile -Command "DISM /Online /Cleanup-Image /CheckHealth | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\dism-health.log', required: true, help: 'Where to append the DISM result. DISM needs an elevated session, so run this task with highest privileges. CheckHealth only reads a flag set by earlier damage; it does not scan or repair anything.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-listening-ports-snapshot',
    name: 'Log Listening TCP Ports (Windows)',
    description: 'Append the machine\u2019s listening TCP ports and the process IDs that own them to a log file on a schedule, so a service that starts listening unexpectedly shows up as a new line in the history instead of going unnoticed.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'network', 'security'],
    icon: 'Network',
    trigger: sched('0 7 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-NetTCPConnection -State Listen | Sort-Object LocalPort | Select-Object LocalAddress, LocalPort, OwningProcess | Format-Table -AutoSize | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\listening-ports.log', required: true, help: 'Where to append each snapshot. Compare snapshots over time to spot a new listener; this records what is open and does not judge whether it should be.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'cln-macos-trash-purge',
    name: 'Purge Old Items from the Trash (macOS)',
    description: 'Permanently delete items that have sat in the macOS Trash longer than a number of days, on a schedule, so deleted files stop holding disk space without wiping something you binned this morning.',
    runtime: 'bash',
    os: 'macos',
    category: 'cleanup',
    tags: ['cleanup', 'macos', 'disk', 'trash'],
    icon: 'Trash2',
    trigger: sched('0 5 * * 0'),
    commandTemplate: '/bin/bash -c "find $HOME/.Trash -mindepth 1 -maxdepth 1 -mtime +{{days}} -exec rm -rf {} +"',
    parameters: [
      { key: 'days', label: 'Older than (days)', type: 'number', default: '30', required: true, help: 'Items last modified more than this many days ago are deleted permanently. The job may need Full Disk Access to read the Trash.' }
    ],
    compatibleTargets: ['macos']
  },
  {
    schemaVersion: '1.0',
    id: 'bkp-restic-backup',
    name: 'Back Up a Folder with restic',
    description: 'Take an encrypted, deduplicated snapshot of a folder into a restic repository on a schedule, so you keep a browsable history of every run for the cost of only what changed, which a plain zip or mirror cannot give you.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'backup',
    tags: ['backup', 'restic', 'snapshot', 'encrypted'],
    icon: 'Archive',
    trigger: sched('0 1 * * *'),
    commandTemplate: 'restic backup "{{sourcePath}}" --repo "{{repoPath}}" --password-file "{{passwordFile}}"',
    parameters: [
      { key: 'sourcePath', label: 'Folder to back up', type: 'path', default: '', required: true, help: 'Absolute path to the folder whose contents are snapshotted. The restic command-line tool must be installed and on the PATH.' },
      { key: 'repoPath', label: 'Repository path', type: 'path', default: '', required: true, help: 'Absolute path of an existing restic repository, created once beforehand with restic init. Put it on a different drive or a synced folder, not next to the source.' },
      { key: 'passwordFile', label: 'Password file path', type: 'path', default: '', required: true, help: 'Absolute path to a file containing only the repository password, readable by the account that runs the task. Losing the password means losing the backups.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'bkp-mysql-dump',
    name: 'Back Up a MySQL / MariaDB Database',
    description: 'Write a full logical dump of one MySQL or MariaDB database to a file on a schedule with mysqldump, for the database engine the catalog’s PostgreSQL and SQLite backups do not cover.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'backup',
    tags: ['backup', 'database', 'mysql', 'mariadb'],
    icon: 'Database',
    trigger: sched('15 3 * * *'),
    commandTemplate: 'mysqldump --user={{dbUser}} --single-transaction --result-file={{backupPath}} {{dbName}}',
    parameters: [
      { key: 'dbUser', label: 'Database user', type: 'text', default: 'root', required: true, help: 'The MySQL account to connect as. Store its password in a client option file such as my.cnf under a client section, because this command never prompts and never puts a password on the command line.' },
      { key: 'dbName', label: 'Database name', type: 'text', default: '', required: true, help: 'The database to dump. The mysqldump tool must be installed and on the PATH.' },
      { key: 'backupPath', label: 'Backup file path', type: 'path', default: '', required: true, help: 'Absolute path of the .sql file to write, with no spaces in it. It is overwritten on every run, so rotate it separately if you want history.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'ntf-ntfy-push',
    name: 'Push Notification via ntfy',
    description: 'Send a scheduled push notification to your phone or desktop through ntfy, a free pub-sub service, with a single HTTP request and no account or app credentials to manage.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'notification',
    tags: ['notification', 'ntfy', 'push', 'mobile'],
    icon: 'BellRing',
    trigger: sched('0 8 * * 1-5'),
    commandTemplate: 'curl -fsS -d "{{message}}" "https://ntfy.sh/{{topic}}"',
    parameters: [
      { key: 'topic', label: 'ntfy topic', type: 'text', default: '', required: true, help: 'The topic name to publish to. Anyone who knows a topic name can read it, so choose a long, hard-to-guess one and subscribe to it in the ntfy app. The curl tool must be installed.' },
      { key: 'message', label: 'Message', type: 'text', default: 'Scheduled reminder from Cronsole', required: true, help: 'The notification text. Avoid double quotes in it.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'dev-pip-audit-check',
    name: 'Dependency Security Audit (pip)',
    description: 'Scan a Python project’s requirements file for packages with known vulnerabilities using pip-audit on a schedule and write the findings to a report, the Python counterpart to the npm audit template.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['dev', 'python', 'pip', 'security', 'dependencies'],
    icon: 'ShieldAlert',
    trigger: sched('0 7 * * 1'),
    commandTemplate: 'pip-audit -r "{{requirementsPath}}" -o "{{reportPath}}"',
    parameters: [
      { key: 'requirementsPath', label: 'Requirements file path', type: 'path', default: '', required: true, help: 'Absolute path to the requirements.txt to audit. The pip-audit tool must be installed, for example with pip install pip-audit.' },
      { key: 'reportPath', label: 'Report file path', type: 'path', default: '', required: true, help: 'Where to write the audit report. pip-audit exits non-zero when it finds a vulnerable package, so the run shows as failed exactly when there is something to fix.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'dev-pytest-run',
    name: 'Scheduled Test Run (pytest)',
    description: 'Run a Python project’s pytest suite on a schedule and write a JUnit XML report, the Python counterpart to the npm test template. A failing test makes the run fail.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['dev', 'python', 'pytest', 'test', 'ci'],
    icon: 'FlaskConical',
    trigger: sched('0 5 * * *'),
    commandTemplate: 'python -m pytest "{{testsPath}}" -q --junitxml="{{reportPath}}"',
    parameters: [
      { key: 'testsPath', label: 'Tests path', type: 'path', default: '', required: true, help: 'Absolute path to the folder or file pytest should run. Python and pytest must be installed, for example with pip install pytest.' },
      { key: 'reportPath', label: 'JUnit report path', type: 'path', default: '', required: true, help: 'Where to write the JUnit XML report. It is overwritten on every run.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'bkp-mongodump',
    name: 'Back Up a MongoDB Database',
    description: 'Write a compressed archive of one MongoDB database to a file on a schedule with mongodump, for the document store the catalog’s PostgreSQL, MySQL and SQLite backups do not cover.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'backup',
    tags: ['backup', 'database', 'mongodb'],
    icon: 'Database',
    trigger: sched('30 3 * * *'),
    commandTemplate: 'mongodump --uri={{mongoUri}} --archive={{archivePath}} --gzip',
    parameters: [
      { key: 'mongoUri', label: 'MongoDB connection URI', type: 'text', default: 'mongodb://localhost:27017/mydb', required: true, help: 'The connection string including the database name, with no spaces in it. A password in the URI is stored in the task, so prefer a local or credential-free connection. The mongodump tool must be installed and on the PATH.' },
      { key: 'archivePath', label: 'Archive file path', type: 'path', default: '', required: true, help: 'Absolute path of the .gz archive to write, with no spaces in it. It is overwritten on every run, so rotate it separately if you want history.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'bkp-redis-bgsave',
    name: 'Redis Snapshot (BGSAVE)',
    description: 'Ask a Redis server to write an RDB snapshot to its own disk in the background on a schedule with redis-cli. This triggers the snapshot on the server; it does not copy the file anywhere else.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'backup',
    tags: ['backup', 'database', 'redis', 'snapshot'],
    icon: 'Database',
    trigger: sched('45 3 * * *'),
    commandTemplate: 'redis-cli -h {{redisHost}} -p {{redisPort}} BGSAVE',
    parameters: [
      { key: 'redisHost', label: 'Redis host', type: 'text', default: '127.0.0.1', required: true, help: 'The hostname or address of the Redis server. The redis-cli tool must be installed and on the PATH.' },
      { key: 'redisPort', label: 'Redis port', type: 'text', default: '6379', required: true, help: 'The port the Redis server listens on. This command sends no password, so the server must allow unauthenticated access from this machine.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'cln-pip-cache-purge',
    name: 'Purge the pip Download Cache',
    description: 'Delete every wheel and HTTP response pip has cached on a schedule to reclaim disk space; the next install simply downloads again. This only touches pip’s cache, never installed packages.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'cleanup',
    tags: ['cleanup', 'python', 'pip', 'cache', 'disk'],
    icon: 'Trash2',
    trigger: sched('0 4 1 * *'),
    commandTemplate: 'python -m pip cache purge',
    parameters: [],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'dev-cargo-audit-check',
    name: 'Dependency Security Audit (Cargo)',
    description: 'Scan a Rust project’s Cargo.lock for crates with known security advisories using cargo-audit on a schedule, the Rust counterpart to the npm and pip audit templates.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['dev', 'rust', 'cargo', 'security', 'dependencies'],
    icon: 'ShieldAlert',
    trigger: sched('0 7 * * 2'),
    commandTemplate: 'cargo audit --file "{{lockfilePath}}"',
    parameters: [
      { key: 'lockfilePath', label: 'Cargo.lock path', type: 'path', default: '', required: true, help: 'Absolute path to the Cargo.lock file to audit. The cargo-audit tool must be installed, for example with cargo install cargo-audit. It exits non-zero when it finds a vulnerable crate, so the run shows as failed exactly when there is something to fix.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'dev-go-test-run',
    name: 'Scheduled Test Run (Go)',
    description: 'Run every test in a Go module on a schedule with go test, the Go counterpart to the npm test and pytest templates. A failing test makes the run fail.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['dev', 'go', 'test', 'ci'],
    icon: 'FlaskConical',
    trigger: sched('30 5 * * *'),
    commandTemplate: 'go test -C "{{modulePath}}" ./...',
    parameters: [
      { key: 'modulePath', label: 'Module folder', type: 'path', default: '', required: true, help: 'Absolute path to the folder containing go.mod, with no spaces in it. Go 1.21 or newer must be installed and on the PATH, because the -C flag changes into this folder before testing.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'ntf-telegram-message',
    name: 'Telegram Bot Message',
    description: 'Send a scheduled message to a Telegram chat through the Bot API with a single HTTPS request, for people who already live in Telegram rather than Slack, Discord or ntfy.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'notification',
    tags: ['notification', 'telegram', 'bot', 'mobile'],
    icon: 'Send',
    trigger: sched('0 8 * * *'),
    commandTemplate: 'curl -fsS https://api.telegram.org/bot{{botToken}}/sendMessage -d chat_id={{chatId}} --data-urlencode "text={{message}}"',
    parameters: [
      { key: 'botToken', label: 'Bot token', type: 'text', default: '', required: true, help: 'The token BotFather gave you when you created the bot. It is stored in the task and visible in its command line, so use a bot made only for this. The curl tool must be installed.' },
      { key: 'chatId', label: 'Chat ID', type: 'text', default: '', required: true, help: 'The numeric ID of the chat to message. Send your bot a message first, then read the ID from the getUpdates method of the Bot API.' },
      { key: 'message', label: 'Message', type: 'text', default: 'Scheduled reminder from Cronsole', required: true, help: 'The notification text. Avoid double quotes in it.' }
    ],
    compatibleTargets: ['windows', 'macos']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-winget-upgrade-report',
    name: 'Report Pending winget Upgrades',
    description: 'List every installed application that has a newer version available through winget and append the list to a log on a schedule. It only reports and never installs anything, so you can review what is outdated before deciding to upgrade.',
    runtime: 'powershell',
    os: 'windows',
    category: 'system',
    tags: ['system', 'windows', 'winget', 'updates'],
    icon: 'PackageSearch',
    trigger: sched('0 8 * * 1'),
    commandTemplate: 'powershell.exe -NoProfile -Command "winget upgrade | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\winget-upgrades.log', required: true, help: 'Where to append each weekly list of upgradable applications. The winget tool must be installed, which it is by default on current Windows 10 and 11.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-local-admins-audit',
    name: 'Audit Local Administrators Group',
    description: 'Record the current members of the local Administrators group to a log on a schedule. Comparing entries over time shows when an account was added to the group, which is a common sign of a mistake or a compromise.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'security', 'audit'],
    icon: 'UserCheck',
    trigger: sched('0 6 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-LocalGroupMember -Group Administrators | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\local-admins.log', required: true, help: 'Where to append the member list on each run. Reading the local group works for a standard scheduled task running as your own account.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-firewall-profile-status',
    name: 'Log Windows Firewall Profile Status',
    description: 'Append the on or off state of the Domain, Private and Public Windows Firewall profiles to a log on a schedule, so a firewall that was switched off by an installer, a script or a person leaves a dated record.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'security', 'firewall'],
    icon: 'ShieldCheck',
    trigger: sched('0 */6 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-NetFirewallProfile | Select-Object Name, Enabled | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\firewall-status.log', required: true, help: 'Where to append the profile states on each run.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-last-boot-uptime',
    name: 'Log Last Boot Time',
    description: 'Append the time the machine last started to a log on a schedule. A boot time that jumps between entries reveals an unexpected reboot or crash that nothing else recorded, which matters most on an unattended machine.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'uptime', 'reboot'],
    icon: 'Clock',
    trigger: sched('0 * * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "(Get-CimInstance Win32_OperatingSystem).LastBootUpTime | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\last-boot.log', required: true, help: 'Where to append the last boot time on each run. One line per run, so compare neighbouring lines to spot a reboot.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-windows-cert-expiry',
    name: 'Log Expiring Windows Certificates',
    description: 'List the certificates in the local machine Personal store that expire within a number of days and append them to a log on a schedule, so a lapsing server, VPN or code-signing certificate is noticed before it breaks something.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'certificates', 'expiry'],
    icon: 'BadgeAlert',
    trigger: sched('0 7 * * 1'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-ChildItem Cert:/LocalMachine/My | Where-Object { $_.NotAfter -lt (Get-Date).AddDays({{withinDays}}) } | Select-Object Subject, NotAfter | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'withinDays', label: 'Warn within (days)', type: 'number', default: '30', required: true, help: 'Certificates that expire within this many days, or have already expired, are written to the log.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\cert-expiry.log', required: true, help: 'Where to append the list on each run. A run that finds nothing expiring writes nothing, so an empty log is good news.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'bkp-wsl-export',
    name: 'Export a WSL Distribution to a Backup File',
    description: 'Export a Windows Subsystem for Linux distribution to a tar file on a schedule, so a development environment that only exists inside WSL can be restored after a bad update or a lost disk. The export overwrites the file at the path you give.',
    runtime: 'executable',
    os: 'windows',
    category: 'backup',
    tags: ['backup', 'windows', 'wsl', 'linux'],
    icon: 'Archive',
    trigger: sched('0 2 * * 0'),
    commandTemplate: 'wsl.exe --export {{distroName}} "{{backupFile}}"',
    parameters: [
      { key: 'distroName', label: 'Distribution name', type: 'text', default: 'Ubuntu', required: true, help: 'The name shown by wsl --list, e.g. Ubuntu. The distribution is stopped briefly while it is exported.' },
      { key: 'backupFile', label: 'Backup file path', type: 'path', default: 'D:\\backups\\wsl-ubuntu.tar', required: true, help: 'Where to write the tar file. It is the size of the whole distribution, so choose a drive with room, and note that each run replaces the previous file.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-defender-signature-age',
    name: 'Log Defender Signature Age',
    description: 'Append the date Microsoft Defender last updated its virus definitions, and whether real-time protection is on, to a log on a schedule. Stale definitions on a machine that is switched off over weekends or sits behind a proxy are otherwise invisible.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'security', 'defender'],
    icon: 'ShieldAlert',
    trigger: sched('0 9 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-MpComputerStatus | Select-Object AntivirusSignatureLastUpdated, RealTimeProtectionEnabled | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\defender-signatures.log', required: true, help: 'Where to append the signature date and protection state on each run. It reports on Microsoft Defender only and shows nothing useful where a third-party antivirus has replaced it.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-macos-filevault-status',
    name: 'Log macOS FileVault Status',
    description: 'Write whether FileVault disk encryption is on to a log file on a schedule, so a laptop whose encryption was switched off or never finished turning on leaves a dated record instead of being discovered after a loss.',
    runtime: 'bash',
    os: 'macos',
    category: 'monitoring',
    tags: ['monitoring', 'macos', 'security', 'filevault'],
    icon: 'Lock',
    trigger: sched('0 9 * * 1'),
    commandTemplate: '/bin/bash -c "fdesetup status >> {{logPath}} 2>&1"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: '/usr/local/var/log/filevault-status.log', required: true, help: 'Where to append the status line on each run. Each line reads FileVault is On or FileVault is Off, so compare neighbouring lines for a change.' }
    ],
    compatibleTargets: ['macos']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-bitlocker-status',
    name: 'Log BitLocker Volume Status',
    description: 'Append the protection state and encryption percentage of every BitLocker volume to a log on a schedule, so a drive whose encryption was suspended or never finished leaves a dated record instead of being discovered after a loss.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'security', 'bitlocker'],
    icon: 'Lock',
    trigger: sched('0 8 * * 1'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-BitLockerVolume | Select-Object MountPoint, ProtectionStatus, VolumeStatus, EncryptionPercentage | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\bitlocker-status.log', required: true, help: 'Where to append the volume states on each run. Reading BitLocker needs administrator rights, so the Windows task must run elevated or the log stays empty and the task reports an error.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-startup-items-snapshot',
    name: 'Log Windows Startup Programs',
    description: 'Append the list of programs Windows starts at logon, with the command and registry or folder location each comes from, to a log on a schedule. Diffing two snapshots shows a program that quietly added itself to startup.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'security', 'startup'],
    icon: 'ListChecks',
    trigger: sched('0 6 * * 1'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-CimInstance Win32_StartupCommand | Select-Object Name, Command, Location | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\startup-items.log', required: true, help: 'Where to append the snapshot on each run. Each run adds the whole list again, so compare the latest block with the one before it to spot a new entry.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-hosts-file-hash',
    name: 'Log Windows Hosts File Hash',
    description: 'Append the SHA-256 hash of the Windows hosts file to a log on a schedule. The file silently redirects hostnames, so a hash that changes between entries reveals an edit by malware or an installer that nothing else recorded.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'security', 'integrity'],
    icon: 'ShieldCheck',
    trigger: sched('0 7 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-FileHash C:/Windows/System32/drivers/etc/hosts -Algorithm SHA256 | Select-Object Hash, Path | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\hosts-hash.log', required: true, help: 'Where to append the hash on each run. The hash alone does not say what changed, so keep a copy of the file you trust to compare against when it differs.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-macos-disk-free',
    name: 'Log macOS Disk Free Space',
    description: 'Append the size, used space and free space of a volume to a log file on a schedule, so a Mac that is slowly filling up leaves a trend you can read before updates and backups start failing for lack of room.',
    runtime: 'bash',
    os: 'macos',
    category: 'monitoring',
    tags: ['monitoring', 'macos', 'disk', 'report'],
    icon: 'HardDrive',
    trigger: sched('0 8 * * *'),
    commandTemplate: '/bin/bash -c "df -h {{volumePath}} >> {{logPath}} 2>&1"',
    parameters: [
      { key: 'volumePath', label: 'Volume path', type: 'path', default: '/', required: true, help: 'The mount point to report on, for example / for the startup disk or /Volumes/Backup for an external drive.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: '/usr/local/var/log/disk-free.log', required: true, help: 'Where to append the usage line on each run. Each entry repeats the column headings, so the file stays readable on its own.' }
    ],
    compatibleTargets: ['macos']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-memory-free-snapshot',
    name: 'Log Free Memory',
    description: 'Append the amount of free physical memory to a log on a schedule. A machine that is slowly leaking memory shows a falling trend here days before it starts paging and stalling, which a single Task Manager glance never reveals.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'memory', 'report'],
    icon: 'MemoryStick',
    trigger: sched('0 * * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Write-Output ((Get-Date -Format s) + \' free_KB=\' + (Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory) | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\free-memory.log', required: true, help: 'Where to append one line per run, in the form a timestamp then free_KB=number. The figure is kilobytes of free physical memory, so divide by 1048576 for gigabytes.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-failed-logons',
    name: 'Log Failed Windows Sign-ins',
    description: 'Count the failed sign-in attempts recorded in the Security event log over the last few hours and append the count to a log on a schedule. A sudden jump on a machine with remote desktop or file sharing exposed is the earliest sign of password guessing.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'security', 'logon'],
    icon: 'ShieldAlert',
    trigger: sched('0 * * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Write-Output ((Get-Date -Format s) + \' failed_logons=\' + @(Get-WinEvent -FilterHashtable @{LogName=\'Security\';Id=4625;StartTime=(Get-Date).AddHours(-{{hours}})} -ErrorAction SilentlyContinue).Count) | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'hours', label: 'Look back (hours)', type: 'number', default: '1', required: true, help: 'How far back to count failed sign-ins on each run. Match it to the schedule so successive runs do not count the same events twice.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\failed-logons.log', required: true, help: 'Where to append one line per run, in the form a timestamp then failed_logons=number. Reading the Security log needs the elevated Windows agent, and without it the count is always 0.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-public-ip-log',
    name: 'Log Public IP Address',
    description: 'Look up the machine public IP address on a schedule and append it to a log. A changed address explains why a home server, VPN or remote-access rule suddenly stopped working after the provider reassigned it.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'network', 'ip'],
    icon: 'Globe',
    trigger: sched('0 */6 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Write-Output ((Get-Date -Format s) + \' \' + (Invoke-RestMethod {{lookupUrl}})) | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'lookupUrl', label: 'Lookup URL', type: 'url', default: 'https://api.ipify.org', required: true, help: 'A service that answers with your public address as plain text. Each run makes one request to it, so use one you are happy to contact.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\public-ip.log', required: true, help: 'Where to append one line per run with a timestamp and the address. Compare neighbouring lines to see when it changed.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'bkp-driver-export',
    name: 'Export Installed Drivers',
    description: 'Export every third-party driver installed on the machine to a folder on a schedule, so a clean Windows reinstall can restore the network, storage and graphics drivers without hunting for downloads. Needs the elevated Windows agent.',
    runtime: 'executable',
    os: 'windows',
    category: 'backup',
    tags: ['backup', 'windows', 'drivers', 'restore'],
    icon: 'Archive',
    trigger: sched('0 3 * * 0'),
    commandTemplate: 'pnputil.exe /export-driver * "{{backupFolder}}"',
    parameters: [
      { key: 'backupFolder', label: 'Backup folder', type: 'path', default: 'D:\\backups\\drivers', required: true, help: 'An existing folder to export the driver packages into. Each run writes the full set again, so choose a drive with room and clear old copies yourself.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-sfc-verify-only',
    name: 'Verify System Files Without Repairing (SFC)',
    description: 'Run Windows System File Checker in read-only mode on a schedule and append the result to a log file, so a damaged or replaced system file is noticed before it breaks an update or a feature. It reports only; it never changes a file.',
    runtime: 'powershell',
    os: 'windows',
    category: 'system',
    tags: ['system', 'windows', 'sfc', 'health'],
    icon: 'ShieldCheck',
    trigger: sched('0 4 * * 6'),
    commandTemplate: 'powershell.exe -NoProfile -Command "sfc /verifyonly | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\sfc-verify.log', required: true, help: 'Where to append the SFC output. SFC needs an elevated session, so run this task with highest privileges. The scan takes several minutes, and if it reports violations you repair them yourself with sfc /scannow.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'sys-ssd-retrim',
    name: 'Re-Trim an SSD Volume',
    description: 'Send Windows\u2019 re-trim command to one SSD volume on a schedule so the drive is told which blocks are free, which keeps write performance steady on a disk that is rarely idle when Windows\u2019 own optimizer would run. Needs the elevated Windows agent.',
    runtime: 'powershell',
    os: 'windows',
    category: 'system',
    tags: ['system', 'windows', 'ssd', 'disk'],
    icon: 'HardDrive',
    trigger: sched('0 3 * * 0'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Optimize-Volume -DriveLetter {{driveLetter}} -ReTrim"',
    parameters: [
      { key: 'driveLetter', label: 'Drive letter', type: 'text', default: 'C', required: true, help: 'A single drive letter without a colon, for a volume that sits on an SSD. Do not point this at a spinning disk; use Windows\u2019 own defragmenter for those.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'cln-windows-temp-purge',
    name: 'Clear Old Files from the Windows Temp Folder',
    description: 'Delete files in the Windows temp folder that have not been touched for a number of days, to reclaim disk that installers and crashed programs leave behind. Files still in use are skipped quietly.',
    runtime: 'powershell',
    os: 'windows',
    category: 'cleanup',
    tags: ['cleanup', 'windows', 'disk', 'temp'],
    icon: 'CalendarX',
    trigger: sched('30 4 * * 0'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-ChildItem -Path $env:TEMP -Recurse -File -ErrorAction SilentlyContinue | Where-Object LastWriteTime -lt (Get-Date).AddDays(-{{days}}) | Remove-Item -Force -ErrorAction SilentlyContinue"',
    parameters: [
      { key: 'days', label: 'Older than (days)', type: 'text', default: '7', required: true, help: 'Delete temp files last modified more than this many days ago. It cleans the temp folder of the account the task runs as, so the elevated agent clears the SYSTEM or administrator temp folder, not your own.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-stopped-auto-services',
    name: 'Log Automatic Services That Are Not Running',
    description: 'List every Windows service set to start automatically that is currently stopped and append the list to a log file on a schedule, so a service that crashed or failed to start after a reboot leaves a record without you having to name it in advance.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'services', 'health'],
    icon: 'Activity',
    trigger: sched('0 8 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-CimInstance Win32_Service | Where-Object { $_.StartMode -eq \'Auto\' -and $_.State -ne \'Running\' } | Select-Object Name, State, ExitCode | Format-Table -AutoSize | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\stopped-auto-services.log', required: true, help: 'Where to append each snapshot. Some automatic services, such as delayed-start or trigger-start ones, are normally stopped, so compare lines over time and treat a new name as the signal.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-unexpected-shutdowns',
    name: 'Log Unexpected Shutdowns and Crashes',
    description: 'Once a week, search the System event log for Kernel-Power 41 and EventLog 6008 entries from the last seven days and append them to a log file, so a machine that lost power or blue-screened leaves a record even when nobody was at the keyboard.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'event-log', 'reliability'],
    icon: 'Activity',
    trigger: sched('0 7 * * 1'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-WinEvent -FilterHashtable @{LogName=\'System\'; Id=41,6008; StartTime=(Get-Date).AddDays(-7)} -ErrorAction SilentlyContinue | Select-Object TimeCreated, Id, ProviderName | Format-Table -AutoSize | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\unexpected-shutdowns.log', required: true, help: 'Where to append each weekly result. A week with no unexpected shutdown appends nothing, so an empty stretch in the file is the healthy case; the same event can repeat across runs when it falls inside two seven-day windows.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'bkp-scheduled-tasks-export',
    name: 'Export Task Scheduler Tasks to XML',
    description: 'Export every Task Scheduler task outside the built-in Microsoft folders to one XML file each in a backup folder on a schedule, so a rebuilt machine can re-import your own jobs with schtasks or the Task Scheduler import dialog. Existing files with the same task name are overwritten.',
    runtime: 'powershell',
    os: 'windows',
    category: 'backup',
    tags: ['backup', 'windows', 'task-scheduler', 'restore'],
    icon: 'Archive',
    trigger: sched('30 3 * * 0'),
    commandTemplate: 'powershell.exe -NoProfile -Command "New-Item -ItemType Directory -Force -Path \'{{backupFolder}}\' | Out-Null; Get-ScheduledTask | Where-Object { $_.TaskPath -notlike \'\\Microsoft\\*\' } | ForEach-Object { Export-ScheduledTask -TaskName $_.TaskName -TaskPath $_.TaskPath | Out-File -Encoding utf8 (Join-Path \'{{backupFolder}}\' ($_.TaskName + \'.xml\')) }"',
    parameters: [
      { key: 'backupFolder', label: 'Backup folder', type: 'path', default: 'D:\\backups\\scheduled-tasks', required: true, help: 'The folder to write one XML file per task into; it is created if missing. Tasks in different folders that share a name overwrite each other, and tasks that run under another account may export without their stored password.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-shared-folders-audit',
    name: 'Log Network Shares Exposed by This PC',
    description: 'Once a day, list every SMB share this Windows machine is offering, including its path and description, and append it to a log file, so an unexpected new share shows up as a changed list instead of going unnoticed.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'security', 'shares'],
    icon: 'Activity',
    trigger: sched('0 6 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-Date -Format s | Out-File -Append \'{{logPath}}\'; Get-SmbShare | Select-Object Name, Path, Description | Format-Table -AutoSize | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\smb-shares.log', required: true, help: 'Where to append each dated snapshot. The built-in administrative shares such as C$ and IPC$ always appear, so compare the named shares across days and treat a new name as the signal.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-largest-files',
    name: 'Log the Largest Files in a Folder',
    description: 'Once a week, find the biggest files under a folder tree and append their sizes and paths to a log file, so you can see what is quietly filling a drive before it runs out of space. It only reports and never deletes anything.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'disk', 'storage'],
    icon: 'HardDrive',
    trigger: sched('0 5 * * 0'),
    commandTemplate: 'powershell.exe -NoProfile -Command "Get-ChildItem -Path \'{{scanFolder}}\' -Recurse -File -ErrorAction SilentlyContinue | Sort-Object Length -Descending | Select-Object -First {{topCount}} @{n=\'MB\';e={[math]::Round($_.Length/1MB,1)}}, FullName | Format-Table -AutoSize | Out-File -Append \'{{logPath}}\'"',
    parameters: [
      { key: 'scanFolder', label: 'Folder to scan', type: 'path', default: 'C:\\Users', required: true, help: 'The folder tree to search. Scanning a whole drive can take many minutes, and folders the agent account cannot read are skipped without error.' },
      { key: 'topCount', label: 'Files to list', type: 'number', default: '20', required: true, help: 'How many of the largest files to record each run.' },
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\largest-files.log', required: true, help: 'Where to append each weekly list.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'bkp-zip-integrity-test',
    name: 'Test the Newest Backup Zip',
    description: 'Once a week, open the newest .zip file in a backup folder, read every entry and verify its checksum, so a corrupt or truncated archive fails the run while you can still make another. Nothing is extracted to disk.',
    runtime: 'powershell',
    os: 'windows',
    category: 'backup',
    tags: ['backup', 'windows', 'zip', 'integrity', 'restore'],
    icon: 'Archive',
    trigger: sched('0 7 * * 0'),
    commandTemplate: 'powershell.exe -NoProfile -Command "$ErrorActionPreference = \'Stop\'; $z = Get-ChildItem -Path \'{{backupFolder}}\' -Filter *.zip -File | Sort-Object LastWriteTime -Descending | Select-Object -First 1; if (-not $z) { Write-Error \'No zip file found in the backup folder\' }; $ErrorActionPreference = \'Continue\'; & $env:SystemRoot\\System32\\tar.exe -cf NUL (\'@\' + $z.FullName); $ErrorActionPreference = \'Stop\'; if ($LASTEXITCODE -ne 0) { Write-Error (\'Archive failed verification: \' + $z.Name) }; Write-Output (\'Verified \' + $z.FullName)"',
    parameters: [
      { key: 'backupFolder', label: 'Backup folder', type: 'path', default: 'D:\\backups', required: true, help: 'The folder holding your .zip backups. Only the most recently written one is tested, subfolders are not searched, and password-protected archives fail the check. Requires the tar.exe built into Windows 10 and later.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'mon-device-errors',
    name: 'Flag Devices with Driver Errors',
    description: 'Once a day, list connected hardware that Windows reports in an error or degraded state, append it to a log file and fail the run when any is found, so a broken driver or failing peripheral does not sit unnoticed in Device Manager.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['monitoring', 'windows', 'hardware', 'drivers'],
    icon: 'Activity',
    trigger: sched('0 8 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "$ErrorActionPreference = \'Stop\'; $d = @(Get-PnpDevice -PresentOnly | Where-Object { $_.Status -in \'Error\', \'Degraded\' }); ((Get-Date -Format s) + \' devices with problems: \' + $d.Count) | Out-File -Append \'{{logPath}}\'; if ($d.Count) { $d | Format-Table Status, Class, FriendlyName, InstanceId -AutoSize | Out-String -Width 250 | Out-File -Append \'{{logPath}}\'; exit 1 }"',
    parameters: [
      { key: 'logPath', label: 'Log file path', type: 'path', default: 'C:\\logs\\device-errors.log', required: true, help: 'Where to append each daily result. Devices you disabled on purpose are also reported as errors by Windows, so expect them in the list.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'data-download-file',
    name: 'Download a File on a Schedule',
    description: 'Save a timestamped copy of a file from a URL into a local folder once a day, for data feeds, exports and published reports that are overwritten at the source. The run fails when the download does not succeed.',
    runtime: 'powershell',
    os: 'windows',
    category: 'data-sync',
    tags: ['data', 'windows', 'download', 'http', 'sync'],
    icon: 'Download',
    trigger: sched('0 6 * * *'),
    commandTemplate: 'powershell.exe -NoProfile -Command "$ErrorActionPreference = \'Stop\'; $ProgressPreference = \'SilentlyContinue\'; New-Item -ItemType Directory -Force -Path \'{{destFolder}}\' | Out-Null; $out = Join-Path \'{{destFolder}}\' ((Get-Date -Format yyyyMMdd-HHmmss) + \'-{{fileName}}\'); Invoke-WebRequest -Uri \'{{url}}\' -OutFile $out -UseBasicParsing; Write-Output (\'Saved \' + $out)"',
    parameters: [
      { ...P.url, help: 'The direct link to the file. It must be downloadable without signing in.' },
      { key: 'destFolder', label: 'Destination folder', type: 'path', default: 'D:\\data\\downloads', required: true, help: 'The folder to save into; it is created if missing. Old copies are never removed, so pair it with a cleanup task.' },
      { key: 'fileName', label: 'File name', type: 'text', default: 'data.csv', required: true, help: 'The name to save as, with its extension. A date and time are put in front of it on every run.' }
    ],
    compatibleTargets: ['windows']
  },
  {
    schemaVersion: '1.0',
    id: 'bkp-hyperv-vm-export',
    name: 'Export a Hyper-V Virtual Machine',
    description: 'Once a week, export one Hyper-V virtual machine with its disks and configuration into a new dated folder, so it can be imported again after a bad update or a lost drive. It needs Hyper-V and the elevated Windows agent.',
    runtime: 'powershell',
    os: 'windows',
    category: 'backup',
    tags: ['backup', 'windows', 'hyper-v', 'virtual-machine'],
    icon: 'Archive',
    trigger: sched('0 2 * * 0'),
    commandTemplate: 'powershell.exe -NoProfile -Command "$ErrorActionPreference = \'Stop\'; $out = Join-Path \'{{backupFolder}}\' (Get-Date -Format yyyyMMdd-HHmmss); Export-VM -Name \'{{vmName}}\' -Path $out; Write-Output (\'Exported to \' + $out)"',
    parameters: [
      { key: 'vmName', label: 'Virtual machine name', type: 'text', default: '', required: true, help: 'The name exactly as Hyper-V Manager shows it.' },
      { key: 'backupFolder', label: 'Backup folder', type: 'path', default: 'D:\\backups\\hyperv', required: true, help: 'Where each export is written. Every run is a full copy of the machine and old copies are never removed, so choose a drive with room.' }
    ],
    compatibleTargets: ['windows']
  }
];

// =====================================================================
// Cronsole-native Pack — the backend is the scheduler (2026-08-13)
//
// The catalog had **no** `cronsole-native` template until this pack, which made
// the one source Cronsole fully owns the only one with nothing in the library.
// Two job types, and the distinction is visible in the command:
//
//   • a command that IS a url  → an HTTP job (GET)
//   • anything else            → an EXEC job, no shell, `{executable, args[]}`
//
// (`services/nativeJob.ts` owns that rule; the connector refused every non-URL
// command until the same date, which is the other half of why this pack could
// not exist.)
//
// **Where these run is the thing to get right.** A native task runs wherever the
// *backend* runs — the user's machine on a host-run stack, and inside the
// container on a Dockerized one, against a filesystem that is not theirs. So the
// EXEC entries name that in their help text rather than leaving someone to
// discover it as "executable not found" for a file they can see in Explorer. A
// script that must run **as the user**, or survive Cronsole being down, belongs
// on the Windows agent instead — which is what every other pack here targets.
//
// None are OS-specific: `cross-platform` is the honest answer when the executing
// host is Cronsole's own backend rather than a machine the template picked.
// =====================================================================
const nativePack: RegistryTemplate[] = [
  {
    schemaVersion: '1.0',
    id: 'native-run-program',
    core: true,
    name: 'Run a Program (Cronsole)',
    description:
      'Run any executable with arguments on the machine hosting Cronsole — no agent, no Task Scheduler entry. Cronsole schedules and runs it itself.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'other',
    tags: ['cronsole-native', 'script', 'executable'],
    icon: 'PlayCircle',
    isStarter: true,
    trigger: sched('0 7 * * *'),
    // `{{args}}` is deliberately bare — the author's multi-argument slot, which
    // tokenizes in place. `{{exePath}}` is quoted, so a path with spaces stays
    // exactly one argument. There is no shell: nothing here is interpreted.
    commandTemplate: '"{{exePath}}" {{args}}',
    parameters: [
      {
        ...P.exePath,
        help: 'Absolute path to the program, as seen by the machine running the Cronsole backend. On a Dockerized stack that is the container, not your desktop.'
      },
      P.args
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-node-script',
    name: 'Node Script (Cronsole)',
    description: 'Run a Node.js script on the Cronsole host on a schedule.',
    runtime: 'node',
    os: 'cross-platform',
    category: 'other',
    tags: ['cronsole-native', 'script', 'node'],
    icon: 'FileCode',
    isStarter: true,
    trigger: sched('0 6 * * *'),
    commandTemplate: 'node "{{scriptPath}}" {{args}}',
    parameters: [
      {
        ...P.scriptPath,
        help: 'Absolute path to the .js/.mjs file on the machine running the Cronsole backend.'
      },
      P.args
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-python-script',
    name: 'Python Script (Cronsole)',
    description: 'Run a Python script on the Cronsole host on a schedule.',
    runtime: 'python',
    os: 'cross-platform',
    category: 'other',
    tags: ['cronsole-native', 'script', 'python'],
    icon: 'FileTerminal',
    isStarter: true,
    trigger: sched('0 6 * * *'),
    commandTemplate: 'python "{{scriptPath}}" {{args}}',
    parameters: [
      {
        ...P.scriptPath,
        help: 'Absolute path to the .py file on the machine running the Cronsole backend. `python` must be on that machine’s PATH.'
      },
      P.args
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-git-pull',
    name: 'Keep a Repo Fresh (Cronsole)',
    description:
      'Pull the latest commits into a local repository on the Cronsole host — the agent-free version of Git Sync.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['cronsole-native', 'git', 'sync'],
    icon: 'GitBranch',
    trigger: sched('0 */6 * * *'),
    commandTemplate: 'git -C "{{repoPath}}" pull --ff-only',
    parameters: [
      {
        ...P.repoPath,
        help: 'Absolute path to the repository on the machine running the Cronsole backend. `--ff-only` refuses rather than creating a merge nobody reviewed.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-http-uptime-check',
    core: true,
    name: 'Uptime Check (Cronsole)',
    description:
      'Call a URL every few minutes and record whether it answered. Runs in Cronsole itself — no agent, and it works on a machine with no Task Scheduler.',
    runtime: 'http',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['cronsole-native', 'http', 'monitoring', 'uptime'],
    icon: 'Activity',
    trigger: sched('*/5 * * * *'),
    // A native HTTP job created from a template is a **GET**: the connector
    // receives one command string and a URL is all it can carry. A job that
    // needs a method, headers or a body is a full spec — the New Task modal, or
    // POST /api/tasks/native.
    commandTemplate: '{{url}}',
    parameters: [
      {
        ...P.url,
        help: 'The endpoint to GET. A non-2xx response is recorded as a failed run, which is what makes this a check rather than a ping.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-http-heartbeat',
    name: 'Monitor Heartbeat (Cronsole)',
    description:
      'Ping a dead-man’s-switch URL (Healthchecks.io, Better Stack, Cronitor) on a schedule so an outside monitor notices when Cronsole itself stops.',
    runtime: 'http',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['cronsole-native', 'http', 'monitoring', 'heartbeat'],
    icon: 'HeartPulse',
    trigger: sched('0 * * * *'),
    commandTemplate: '{{url}}',
    parameters: [
      {
        ...P.url,
        help: 'The heartbeat URL your monitor gave you. It alerts when the ping stops — which is the one failure a scheduler cannot report about itself.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-ffmpeg-transcode',
    name: 'Transcode Video (ffmpeg)',
    description:
      'Re-encode a video file to H.264 with ffmpeg on the machine hosting Cronsole, useful for shrinking recordings dropped into a watch folder before they pile up on disk.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'media',
    tags: ['cronsole-native', 'media', 'video', 'ffmpeg'],
    icon: 'Film',
    trigger: sched('0 2 * * *'),
    commandTemplate: 'ffmpeg -y -i "{{inputFile}}" -c:v libx264 -crf {{quality}} "{{outputFile}}"',
    parameters: [
      {
        key: 'inputFile',
        label: 'Source video path',
        type: 'path',
        default: '',
        required: true,
        help: 'Absolute path to the source video file, as seen by the machine running the Cronsole backend. ffmpeg must already be on that machine\u2019s PATH.'
      },
      {
        key: 'outputFile',
        label: 'Output video path',
        type: 'path',
        default: '',
        required: true,
        help: 'Where to write the transcoded file. Must be a different path than the source — ffmpeg cannot write over the file it is reading.'
      },
      {
        key: 'quality',
        label: 'CRF quality',
        type: 'text',
        default: '23',
        required: true,
        help: 'The x264 CRF value. Lower means higher quality and a larger file; 18 to 28 is the usual range.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-image-resize',
    name: 'Resize Images in a Folder (ImageMagick)',
    description:
      'Batch-resize every image matching a pattern to a maximum width using ImageMagick, on the machine hosting Cronsole — a way to keep a photo drop folder from filling disk with full-resolution originals.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'media',
    tags: ['cronsole-native', 'media', 'images', 'imagemagick'],
    icon: 'ImageDown',
    trigger: sched('0 3 * * *'),
    commandTemplate: 'magick mogrify -path "{{outputDir}}" -resize {{maxWidth}} "{{inputPattern}}"',
    parameters: [
      {
        key: 'inputPattern',
        label: 'Input file pattern',
        type: 'text',
        default: '',
        required: true,
        help: 'Files to resize, as a path or wildcard such as C:\\photos\\*.jpg, resolved on the machine running the Cronsole backend. ImageMagick must already be installed there.'
      },
      {
        key: 'outputDir',
        label: 'Output folder',
        type: 'path',
        default: '',
        required: true,
        help: 'Where the resized copies are written. Use a different folder than the input — mogrify overwrites files in place otherwise.'
      },
      {
        key: 'maxWidth',
        label: 'Max width (pixels)',
        type: 'text',
        default: '1920',
        required: true,
        help: 'Images wider than this are scaled down proportionally; images already narrower are left unchanged.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  }
];

// =====================================================================
// Cronsole Scripts & Checks Pack — the two job types added 2026-08-15
// (ADR 0002 — docs/adr/0002-native-job-types.md)
//
// These use the registry's two newest action kinds, and both exist because a
// command line cannot express them:
//
//   • `script` — the BODY is the template. Every other native template points at
//     a file that must already exist on the backend's machine, which is a
//     filesystem the user cannot see on a Dockerized stack. A script template
//     carries its own content, so it works on a fresh install with nothing on
//     disk. That is the whole reason the type exists, and the reason the catalog
//     could not offer a working script until now.
//
//   • `check` — a probe plus what it must equal. The value is not the request,
//     it is the ASSERTION: a 200 serving an error page has to be able to fail,
//     and an HTTP job by design cannot express that.
//
// Placeholders substitute into the job spec's string values (never its keys), so
// a parameter is exactly one value with no tokenizer downstream — the safest
// substitution shape in the codebase. See `substituteNativeJob`.
//
// Interpreter choice is deliberate throughout: `node` is the only one guaranteed
// to exist wherever the backend runs, because the backend *is* Node. Anything
// naming PowerShell or Python says so in its help text.
// =====================================================================
const nativeScriptCheckPack: RegistryTemplate[] = [
  {
    schemaVersion: '1.0',
    id: 'native-script-starter',
    core: true,
    name: 'Write a Script (Cronsole)',
    description:
      'A starting point for a scheduled script you write in Cronsole itself. Nothing needs to exist on disk — the body is stored with the task and runs under the interpreter you pick.',
    runtime: 'node',
    os: 'cross-platform',
    category: 'other',
    tags: ['cronsole-native', 'script', 'starter'],
    icon: 'FileCode',
    isStarter: true,
    trigger: sched('0 7 * * *'),
    action: {
      kind: 'script',
      // Node, so the starter template runs on every install including a
      // container with no PowerShell or Python. Edit the interpreter after
      // applying if you want something else.
      interpreter: 'node',
      body: [
        "// Runs on the machine hosting the Cronsole backend.",
        "// Anything printed here lands in the task's run history.",
        "// A non-zero exit is recorded as a failed run.",
        '',
        'const startedAt = new Date();',
        'console.log(`Ran at ${startedAt.toISOString()}`);',
        '',
        '// Replace this with the work.',
        '// process.exit(1) to record a failure.',
        ''
      ].join('\n')
    },
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-script-powershell-disk-report',
    name: 'PowerShell Disk Report (Cronsole)',
    description:
      'Print free space for every fixed drive on the Cronsole host, so the numbers land in the run history and you can read them back over time.',
    runtime: 'powershell',
    os: 'windows',
    category: 'monitoring',
    tags: ['cronsole-native', 'script', 'powershell', 'monitoring', 'disk'],
    icon: 'HardDrive',
    trigger: sched('0 8 * * *'),
    action: {
      kind: 'script',
      interpreter: 'powershell',
      body: [
        '# Needs PowerShell on the machine running the Cronsole backend.',
        '# That is your desktop for a normal install, and the CONTAINER on a',
        '# Dockerized stack — where these drives are the container\u2019s, not yours.',
        '',
        'Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" |',
        '  ForEach-Object {',
        '    $freeGb  = [math]::Round($_.FreeSpace / 1GB, 1)',
        '    $totalGb = [math]::Round($_.Size / 1GB, 1)',
        '    "{0} {1} GB free of {2} GB" -f $_.DeviceID, $freeGb, $totalGb',
        '  }',
        ''
      ].join('\n')
    },
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-check-endpoint-healthy',
    core: true,
    name: 'Endpoint Health Check (Cronsole)',
    description:
      'Call a URL and require the response to actually say it is healthy — not just return 200. A failure here is a fact about your system, so it is worth alerting on.',
    runtime: 'http',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['cronsole-native', 'check', 'monitoring', 'uptime'],
    icon: 'Activity',
    trigger: sched('*/5 * * * *'),
    action: {
      kind: 'check',
      probe: {
        kind: 'http',
        url: '{{url}}',
        method: 'GET',
        expectStatus: { min: 200, max: 299 },
        // The assertion is the point. Without it this is an Uptime Check, which
        // already ships — a health endpoint that returns 200 while reporting a
        // dead database is exactly the case this template exists for.
        expectBodyContains: '{{expectText}}'
      }
    },
    parameters: [
      {
        ...P.url,
        help: 'The health endpoint to call, e.g. https://example.com/healthz.'
      },
      {
        key: 'expectText',
        label: 'Response must contain',
        type: 'string',
        default: 'ok',
        required: true,
        help: 'Text that must appear in the response body. This is what makes it a health check rather than a ping — a 200 without this fails.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-check-backup-fresh',
    core: true,
    name: 'Backup Freshness Check (Cronsole)',
    description:
      'Fail if a backup file has not been written recently — the dead-man switch for a job that stopped silently. A missing file fails too.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'backup',
    tags: ['cronsole-native', 'check', 'backup', 'monitoring'],
    icon: 'ShieldCheck',
    trigger: sched('0 9 * * *'),
    action: {
      kind: 'check',
      probe: {
        kind: 'fileFresh',
        path: '{{filePath}}',
        maxAgeMinutes: '{{maxAgeMinutes}}'
      }
    },
    parameters: [
      {
        key: 'filePath',
        label: 'File to watch',
        type: 'string',
        required: true,
        help: 'Path as seen by the machine running the Cronsole backend — the container on a Dockerized stack, not your desktop. A path that is only valid on your PC will report the file as missing.'
      },
      {
        key: 'maxAgeMinutes',
        label: 'Fail if older than (minutes)',
        type: 'number',
        default: '1440',
        required: true,
        help: 'Default is 24 hours, which suits a nightly backup. Leave headroom for the job to finish.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-check-disk-space',
    name: 'Disk Space Check (Cronsole)',
    description:
      'Fail when free space on a volume drops below your floor, so you hear about it before something else fails for a reason that looks unrelated.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['cronsole-native', 'check', 'monitoring', 'disk'],
    icon: 'HardDrive',
    trigger: sched('0 */6 * * *'),
    action: {
      kind: 'check',
      probe: { kind: 'diskFree', path: '{{volumePath}}', minFreeBytes: '{{minFreeBytes}}' }
    },
    parameters: [
      {
        key: 'volumePath',
        label: 'Path on the volume',
        type: 'string',
        default: 'C:\\',
        required: true,
        help: 'Any path on the volume to measure, as seen by the machine running the Cronsole backend.'
      },
      {
        key: 'minFreeBytes',
        label: 'Minimum free space (bytes)',
        type: 'number',
        default: '10737418240',
        required: true,
        help: 'Default is 10 GB. In bytes, because that is what the check stores — 1 GB is 1073741824.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-script-ssl-cert-expiry',
    name: 'SSL Certificate Expiry Check (Cronsole)',
    description:
      'Connect to a host over TLS and fail the run when its certificate expires within your warning window. Cronsole has no certificate probe yet, so this uses a Node script and the built-in tls module rather than a check job.',
    runtime: 'node',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['cronsole-native', 'script', 'monitoring', 'ssl', 'tls', 'certificate'],
    icon: 'ShieldAlert',
    trigger: sched('0 9 * * *'),
    action: {
      kind: 'script',
      // node, so the check runs wherever the backend runs, with no extra
      // dependency beyond the interpreter itself.
      interpreter: 'node',
      body: [
        '// Runs on the machine hosting the Cronsole backend, using the built-in tls module.',
        '// A non-zero exit records a failed run, same as a check that fails.',
        'const tls = require("tls");',
        '',
        'const host = "{{host}}";',
        'const port = Number("{{port}}");',
        'const warnDays = Number("{{warnDays}}");',
        '',
        'const socket = tls.connect({ host, port, servername: host, timeout: 10000 }, () => {',
        '  const cert = socket.getPeerCertificate();',
        '  socket.end();',
        '  if (!cert || !cert.valid_to) {',
        '    console.error("No certificate returned by " + host + ":" + port);',
        '    process.exitCode = 1;',
        '    return;',
        '  }',
        '  const expiresAt = new Date(cert.valid_to);',
        '  const daysLeft = Math.floor((expiresAt.getTime() - Date.now()) / 86400000);',
        '  console.log("Certificate for " + host + " expires " + expiresAt.toISOString() + " (" + daysLeft + " days left).");',
        '  if (daysLeft < warnDays) {',
        '    console.error("Fewer than " + warnDays + " days remain.");',
        '    process.exitCode = 1;',
        '  }',
        '});',
        '',
        'socket.on("error", (err) => {',
        '  console.error("TLS connection to " + host + ":" + port + " failed: " + err.message);',
        '  process.exitCode = 1;',
        '});',
        '',
        'socket.on("timeout", () => {',
        '  console.error("TLS connection to " + host + ":" + port + " timed out.");',
        '  socket.destroy();',
        '  process.exitCode = 1;',
        '});',
        ''
      ].join('\n')
    },
    parameters: [
      {
        key: 'host',
        label: 'Host',
        type: 'string',
        required: true,
        help: 'Hostname to connect to, resolved from the machine running the Cronsole backend.'
      },
      {
        key: 'port',
        label: 'Port',
        type: 'number',
        default: '443',
        required: true,
        help: 'TLS port to connect to.'
      },
      {
        key: 'warnDays',
        label: 'Warn within (days)',
        type: 'number',
        default: '14',
        required: true,
        help: 'Fail the run when fewer than this many days remain before the certificate expires.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-check-port-open',
    name: 'Port Reachable Check (Cronsole)',
    description:
      'Confirm something still accepts connections on a host and port — a database, a broker, an internal service with no HTTP endpoint to call.',
    runtime: 'executable',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['cronsole-native', 'check', 'monitoring', 'network'],
    icon: 'PlugZap',
    trigger: sched('*/10 * * * *'),
    action: {
      kind: 'check',
      probe: { kind: 'tcp', host: '{{host}}', port: '{{port}}' }
    },
    parameters: [
      {
        key: 'host',
        label: 'Host',
        type: 'string',
        required: true,
        help: 'Resolved from the machine running the Cronsole backend, so an internal name has to be reachable from there.'
      },
      {
        key: 'port',
        label: 'Port',
        type: 'number',
        default: '5432',
        required: true,
        help: 'The check succeeds if a TCP connection is accepted within 15 seconds. It does not log in or send anything.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-script-pending-reboot',
    name: 'Pending Reboot Check (Cronsole)',
    description:
      'Fail the run when Windows has installed updates that need a restart to finish — the gap between kicking off an update scan and actually knowing a reboot is owed.',
    runtime: 'powershell',
    os: 'windows',
    category: 'system',
    tags: ['cronsole-native', 'script', 'system', 'windows', 'updates'],
    icon: 'AlertTriangle',
    trigger: sched('0 9 * * *'),
    action: {
      kind: 'script',
      interpreter: 'powershell',
      body: [
        '# Runs on the machine hosting the Cronsole backend, which must be a Windows host.',
        '# A non-zero exit records a failed run, which is what makes this an alert rather than a status log.',
        '',
        '$pending = $false',
        'if (Test-Path "HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Component Based Servicing\\RebootPending") { $pending = $true }',
        'if (Test-Path "HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\WindowsUpdate\\Auto Update\\RebootRequired") { $pending = $true }',
        '',
        'if ($pending) {',
        '  Write-Output "A reboot is pending."',
        '  exit 1',
        '} else {',
        '  Write-Output "No reboot pending."',
        '}',
        ''
      ].join('\n')
    },
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-script-docker-restart-unhealthy',
    name: 'Restart Unhealthy Docker Containers (Cronsole)',
    description:
      'Restart every Docker container currently reporting an unhealthy health status on the machine hosting Cronsole, so a container stuck failing its healthcheck recovers before you notice it yourself.',
    runtime: 'node',
    os: 'cross-platform',
    category: 'system',
    tags: ['cronsole-native', 'script', 'docker', 'system'],
    icon: 'RefreshCw',
    trigger: sched('*/15 * * * *'),
    action: {
      kind: 'script',
      interpreter: 'node',
      body: [
        '// Runs on the machine hosting the Cronsole backend, and needs the docker CLI',
        '// on that machine’s PATH with permission to talk to the Docker daemon.',
        'const { execSync } = require("child_process");',
        '',
        'let unhealthy = [];',
        'try {',
        '  unhealthy = execSync("docker ps --filter health=unhealthy -q", { encoding: "utf8" })',
        '    .split("\\n")',
        '    .map((line) => line.trim())',
        '    .filter(Boolean);',
        '} catch (err) {',
        '  console.error("Could not list containers: " + err.message);',
        '  process.exitCode = 1;',
        '}',
        '',
        'if (unhealthy.length === 0) {',
        '  console.log("No unhealthy containers.");',
        '} else {',
        '  for (const id of unhealthy) {',
        '    try {',
        '      execSync("docker restart " + id);',
        '      console.log("Restarted " + id);',
        '    } catch (err) {',
        '      console.error("Failed to restart " + id + ": " + err.message);',
        '      process.exitCode = 1;',
        '    }',
        '  }',
        '}',
        ''
      ].join('\n')
    },
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-script-http-response-time',
    name: 'Log HTTP Response Time (Cronsole)',
    description:
      'Time how long a URL takes to respond and fail the run when it is slower than your threshold, so a degraded endpoint shows up as a trend rather than only as a hard outage.',
    runtime: 'node',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['cronsole-native', 'script', 'monitoring', 'http', 'latency'],
    icon: 'Activity',
    trigger: sched('*/10 * * * *'),
    action: {
      kind: 'script',
      interpreter: 'node',
      body: [
        '// Runs on the machine hosting the Cronsole backend. Anything printed here',
        '// lands in the task’s run history; a non-zero exit records a failed run.',
        'const http = require("http");',
        'const https = require("https");',
        '',
        'const url = "{{url}}";',
        'const maxMs = Number("{{maxMs}}");',
        'const client = url.startsWith("https:") ? https : http;',
        'const startedAt = Date.now();',
        '',
        'const req = client.get(url, (res) => {',
        '  res.on("data", () => {});',
        '  res.on("end", () => {',
        '    const elapsedMs = Date.now() - startedAt;',
        '    console.log(url + " responded " + res.statusCode + " in " + elapsedMs + "ms");',
        '    if (elapsedMs > maxMs) {',
        '      console.error("Response took " + elapsedMs + "ms, over the " + maxMs + "ms limit.");',
        '      process.exitCode = 1;',
        '    }',
        '  });',
        '});',
        '',
        'req.on("error", (err) => {',
        '  console.error("Request to " + url + " failed: " + err.message);',
        '  process.exitCode = 1;',
        '});',
        '',
        'req.setTimeout(15000, () => {',
        '  req.destroy(new Error("request timed out"));',
        '});',
        ''
      ].join('\n')
    },
    parameters: [
      {
        ...P.url,
        help: 'The endpoint to time with an HTTP GET.'
      },
      {
        key: 'maxMs',
        label: 'Fail above (ms)',
        type: 'number',
        default: '2000',
        required: true,
        help: 'Record the run as failed when the response takes longer than this many milliseconds.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-script-folder-size-check',
    name: 'Folder Size Check (Cronsole)',
    description:
      'Recursively measure a folder’s total size and fail the run when it grows past your limit, so a folder that is supposed to stay bounded — a queue, a cache, a drop folder — gets noticed before the disk does.',
    runtime: 'node',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['cronsole-native', 'script', 'monitoring', 'disk'],
    icon: 'HardDrive',
    trigger: sched('0 */4 * * *'),
    action: {
      kind: 'script',
      interpreter: 'node',
      body: [
        '// Runs on the machine hosting the Cronsole backend, walking the folder tree.',
        '// A non-zero exit records a failed run.',
        'const fs = require("fs");',
        'const path = require("path");',
        '',
        'const target = "{{folderPath}}";',
        'const maxBytes = Number("{{maxBytes}}");',
        '',
        'function sizeOf(dir) {',
        '  let total = 0;',
        '  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {',
        '    const full = path.join(dir, entry.name);',
        '    if (entry.isDirectory()) {',
        '      total += sizeOf(full);',
        '    } else if (entry.isFile()) {',
        '      total += fs.statSync(full).size;',
        '    }',
        '  }',
        '  return total;',
        '}',
        '',
        'try {',
        '  const bytes = sizeOf(target);',
        '  console.log(target + " is " + bytes + " bytes (limit " + maxBytes + ").");',
        '  if (bytes > maxBytes) {',
        '    console.error("Folder exceeds the configured limit.");',
        '    process.exitCode = 1;',
        '  }',
        '} catch (err) {',
        '  console.error("Could not measure " + target + ": " + err.message);',
        '  process.exitCode = 1;',
        '}',
        ''
      ].join('\n')
    },
    parameters: [
      {
        key: 'folderPath',
        label: 'Folder to measure',
        type: 'string',
        required: true,
        help: 'Absolute path as seen by the machine running the Cronsole backend — the container on a Dockerized stack, not your desktop.'
      },
      {
        key: 'maxBytes',
        label: 'Fail above (bytes)',
        type: 'number',
        default: '10737418240',
        required: true,
        help: 'Default is 10 GB, in bytes — 1 GB is 1073741824.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-script-log-rotate',
    name: 'Rotate & Compress Log Files (Cronsole)',
    description:
      'Compress log files older than a cutoff into .gz archives on the machine hosting Cronsole, then delete archives that have aged past a longer retention window — rotation, not just deletion, so recent history survives compressed instead of disappearing outright.',
    runtime: 'node',
    os: 'cross-platform',
    category: 'cleanup',
    tags: ['cronsole-native', 'script', 'cleanup', 'logs'],
    icon: 'FileArchive',
    trigger: sched('0 3 * * *'),
    action: {
      kind: 'script',
      interpreter: 'node',
      body: [
        '// Runs on the machine hosting the Cronsole backend.',
        '// Compresses files older than the cutoff into .gz, deletes their',
        '// originals, then deletes matching .gz archives past the retention window.',
        'const fs = require("fs");',
        'const path = require("path");',
        'const zlib = require("zlib");',
        '',
        'const dir = "{{logDir}}";',
        'const filterExt = "{{filter}}";',
        'const compressAfterDays = Number("{{days}}");',
        'const deleteAfterDays = Number("{{deleteAfterDays}}");',
        '',
        '// Real glob matching (only "*" needs support): escape everything else that',
        '// is special in a regex, then let each "*" match any run of characters, so',
        '// both "*.log" and "app-*.txt" behave the way the parameter help promises',
        '// instead of the second one silently matching nothing.',
        'function matches(name) {',
        '  const escaped = filterExt.replace(/[.+^${}()|[\\]\\\\]/g, "\\\\$&").replace(/\\*/g, ".*");',
        '  return new RegExp("^" + escaped + "$").test(name);',
        '}',
        '',
        'const now = Date.now();',
        'let compressed = 0;',
        'let deleted = 0;',
        '',
        'try {',
        '  for (const name of fs.readdirSync(dir)) {',
        '    const full = path.join(dir, name);',
        '    const stat = fs.statSync(full);',
        '    if (!stat.isFile()) continue;',
        '    const ageDays = (now - stat.mtimeMs) / 86400000;',
        '',
        '    if (name.endsWith(".gz")) {',
        '      // Only an archive this template would itself have created for the',
        '      // current filter is eligible — never every .gz in the folder.',
        '      if (matches(name.slice(0, -3)) && ageDays > deleteAfterDays) {',
        '        fs.unlinkSync(full);',
        '        deleted++;',
        '      }',
        '      continue;',
        '    }',
        '',
        '    if (matches(name) && ageDays > compressAfterDays) {',
        '      const gzPath = full + ".gz";',
        '      fs.writeFileSync(gzPath, zlib.gzipSync(fs.readFileSync(full)));',
        '      fs.unlinkSync(full);',
        '      compressed++;',
        '    }',
        '  }',
        '  console.log("Compressed " + compressed + " file(s), deleted " + deleted + " expired archive(s).");',
        '} catch (err) {',
        '  console.error("Log rotation failed: " + err.message);',
        '  process.exitCode = 1;',
        '}',
        ''
      ].join('\n')
    },
    parameters: [
      {
        key: 'logDir',
        label: 'Log folder',
        type: 'string',
        required: true,
        help: 'Absolute path as seen by the machine running the Cronsole backend — the container on a Dockerized stack, not your desktop.'
      },
      {
        key: 'filter',
        label: 'File filter',
        type: 'string',
        default: '*.log',
        required: true,
        help: 'Which files are eligible for rotation, e.g. *.log or app-*.txt (a single * wildcard is supported). Only a .gz archive that would itself have come from a matching file is a candidate for deletion — an unrelated .gz already in the folder is left alone.'
      },
      {
        key: 'days',
        label: 'Compress after (days)',
        type: 'number',
        default: '7',
        required: true,
        help: 'Files last modified more than this many days ago are compressed into a .gz archive and removed.'
      },
      {
        key: 'deleteAfterDays',
        label: 'Delete archive after (days)',
        type: 'number',
        default: '90',
        required: true,
        help: 'Compressed .gz archives older than this are deleted permanently.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-check-healthchecks-badge',
    name: 'Healthchecks.io Status Check (Cronsole)',
    description:
      'Read a Healthchecks.io status badge and fail the run unless every check behind it is up — a second, independent reader for a cron fleet that runs somewhere else, so a silent outage shows up in Cronsole instead of waiting on an alert email.',
    runtime: 'http',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['cronsole-native', 'check', 'monitoring', 'healthchecks', 'dead-man-switch'],
    icon: 'HeartPulse',
    trigger: sched('0 * * * *'),
    action: {
      kind: 'check',
      // The JSON badge needs no API key: its URL is a read-only, unguessable
      // link meant for embedding, so the template carries no credential and
      // no `${secret.…}` reference (templateFromTask's rule, from this side).
      probe: {
        kind: 'http',
        url: '{{badgeUrl}}',
        method: 'GET',
        expectStatus: { min: 200, max: 299 },
        expectJsonPath: { path: 'status', equals: 'up' }
      }
    },
    parameters: [
      {
        key: 'badgeUrl',
        label: 'Badge JSON URL',
        type: 'url',
        default: '',
        required: true,
        help: 'From Healthchecks.io › Badges, the JSON format — e.g. https://healthchecks.io/badge/<key>/<tag>.json. A tag badge covers every check with that tag; "*" covers the whole project. A check that is late (grace) fails this too.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-script-content-freshness',
    name: 'Published Content Freshness Check (Cronsole)',
    description:
      'Fail the run when a published page or file has not changed recently, read from its Last-Modified header. The dead-man switch for a generator that stops producing without erroring — the site stays up, so an uptime check stays green.',
    runtime: 'node',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['cronsole-native', 'script', 'monitoring', 'http', 'dead-man-switch'],
    icon: 'History',
    trigger: sched('0 */6 * * *'),
    action: {
      kind: 'script',
      interpreter: 'node',
      body: [
        '// Runs on the machine hosting the Cronsole backend (Node 18+ for fetch).',
        '// A non-zero exit records a failed run.',
        'const url = "{{url}}";',
        'const maxHours = Number("{{maxHours}}");',
        '',
        '(async () => {',
        '  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });',
        '  if (!res.ok) {',
        '    console.error(url + " returned " + res.status);',
        '    process.exitCode = 1;',
        '    return;',
        '  }',
        '  const header = res.headers.get("last-modified");',
        '  // No header is a refusal with its reason, never a pass: "could not tell"',
        '  // and "fresh" must not be the same result.',
        '  if (!header) {',
        '    console.error(url + " sends no Last-Modified header, so its age cannot be read.");',
        '    process.exitCode = 1;',
        '    return;',
        '  }',
        '  const ageHours = (Date.now() - new Date(header).getTime()) / 3600000;',
        '  console.log(url + " last modified " + header + " (" + ageHours.toFixed(1) + "h ago).");',
        '  if (ageHours > maxHours) {',
        '    console.error("Older than the " + maxHours + "h limit.");',
        '    process.exitCode = 1;',
        '  }',
        '})().catch((err) => {',
        '  console.error("Request to " + url + " failed: " + err.message);',
        '  process.exitCode = 1;',
        '});',
        ''
      ].join('\n')
    },
    parameters: [
      {
        ...P.url,
        help: 'A page or file the job regenerates — a feed, a sitemap, an index. Must send a Last-Modified header (GitHub Pages and most static hosts do).'
      },
      {
        key: 'maxHours',
        label: 'Fail when older than (hours)',
        type: 'number',
        default: '36',
        required: true,
        help: 'Set a little above the generator\'s own cadence: 36 for a daily job, 192 for a weekly one.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-script-domain-expiry',
    name: 'Domain Expiry Check (Cronsole)',
    description:
      'Look a domain up over RDAP and fail the run when its registration expires within your warning window. No API key; complements the SSL expiry check, which cannot see a domain that lapses with a valid certificate.',
    runtime: 'node',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['cronsole-native', 'script', 'monitoring', 'dns', 'domain'],
    icon: 'Globe',
    trigger: sched('0 9 * * 1'),
    action: {
      kind: 'script',
      interpreter: 'node',
      body: [
        '// Runs on the machine hosting the Cronsole backend (Node 18+ for fetch).',
        '// rdap.org redirects to the registry that is authoritative for the TLD.',
        'const domain = "{{domain}}";',
        'const warnDays = Number("{{warnDays}}");',
        '',
        '(async () => {',
        '  const res = await fetch("https://rdap.org/domain/" + encodeURIComponent(domain), {',
        '    // rdap.org answers 403 to Node\'s default user agent, so name ourselves.',
        '    headers: { accept: "application/rdap+json", "user-agent": "Cronsole domain-expiry check" },',
        '    signal: AbortSignal.timeout(20000)',
        '  });',
        '  if (!res.ok) {',
        '    console.error("RDAP lookup for " + domain + " returned " + res.status);',
        '    process.exitCode = 1;',
        '    return;',
        '  }',
        '  const data = await res.json();',
        '  const event = (data.events || []).find((e) => e.eventAction === "expiration");',
        '  if (!event) {',
        '    console.error("The registry publishes no expiration date for " + domain + ".");',
        '    process.exitCode = 1;',
        '    return;',
        '  }',
        '  const daysLeft = Math.floor((new Date(event.eventDate).getTime() - Date.now()) / 86400000);',
        '  console.log(domain + " expires " + event.eventDate + " (" + daysLeft + " days left).");',
        '  if (daysLeft < warnDays) {',
        '    console.error("Fewer than " + warnDays + " days remain — renew it.");',
        '    process.exitCode = 1;',
        '  }',
        '})().catch((err) => {',
        '  console.error("RDAP lookup for " + domain + " failed: " + err.message);',
        '  process.exitCode = 1;',
        '});',
        ''
      ].join('\n')
    },
    parameters: [
      {
        key: 'domain',
        label: 'Domain',
        type: 'string',
        required: true,
        help: 'The registered domain, without a subdomain — e.g. example.com.'
      },
      {
        key: 'warnDays',
        label: 'Warn within (days)',
        type: 'number',
        default: '30',
        required: true,
        help: 'Fail the run when fewer than this many days remain before the registration expires.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-script-empty-folder-sweep',
    name: 'Remove Empty Folders (Cronsole)',
    description:
      'Delete the empty directories left under a folder tree on the machine hosting Cronsole, deepest first. It never deletes a file and keeps the top folder you name.',
    runtime: 'node',
    os: 'cross-platform',
    category: 'cleanup',
    tags: ['cronsole-native', 'script', 'cleanup', 'folders'],
    icon: 'Trash2',
    trigger: sched('0 4 * * 0'),
    action: {
      kind: 'script',
      interpreter: 'node',
      body: [
        '// Runs on the machine hosting the Cronsole backend.',
        '// Removes directories that are empty, deepest first. rmdir refuses a folder',
        '// with anything in it, and links and junctions are never followed.',
        'const fs = require("fs");',
        'const path = require("path");',
        '',
        'const root = "{{root}}";',
        'let removed = 0;',
        'let failed = 0;',
        '',
        'function sweep(dir) {',
        '  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {',
        '    if (!entry.isDirectory()) continue;',
        '    const full = path.join(dir, entry.name);',
        '    try {',
        '      sweep(full);',
        '      if (fs.readdirSync(full).length === 0) {',
        '        fs.rmdirSync(full);',
        '        removed++;',
        '      }',
        '    } catch (err) {',
        '      console.error("Skipped " + full + ": " + err.message);',
        '      failed++;',
        '    }',
        '  }',
        '}',
        '',
        'try {',
        '  sweep(root);',
        '  console.log("Removed " + removed + " empty folder(s), skipped " + failed + ".");',
        '  if (failed) process.exitCode = 1;',
        '} catch (err) {',
        '  console.error("Sweep of " + root + " failed: " + err.message);',
        '  process.exitCode = 1;',
        '}',
        ''
      ].join('\n')
    },
    parameters: [
      {
        key: 'root',
        label: 'Folder to sweep',
        type: 'string',
        required: true,
        help: 'The top folder, written with forward slashes, for example D:/Downloads. Every empty folder below it is removed, including ones an application expects to exist, so point it at a tree you know.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-script-git-unpushed-work',
    name: 'Find Uncommitted and Unpushed Git Work (Cronsole)',
    description:
      'Check every Git repository directly inside a folder and fail the run when any has uncommitted changes or commits that are on no remote, so work that exists on only one disk is noticed. It reads only and never commits, fetches or pushes.',
    runtime: 'node',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['cronsole-native', 'script', 'git', 'dev'],
    icon: 'GitBranch',
    trigger: sched('0 17 * * 5'),
    action: {
      kind: 'script',
      interpreter: 'node',
      body: [
        '// Runs on the machine hosting the Cronsole backend. Needs git on PATH.',
        'const fs = require("fs");',
        'const path = require("path");',
        'const { execFileSync } = require("child_process");',
        '',
        'const root = "{{root}}";',
        '',
        'try {',
        '  const dirs = [root].concat(fs.readdirSync(root, { withFileTypes: true })',
        '    .filter((e) => e.isDirectory()).map((e) => path.join(root, e.name)));',
        '  const repos = dirs.filter((d) => fs.existsSync(path.join(d, ".git")));',
        '  let dirty = 0;',
        '  for (const repo of repos) {',
        '    // fsmonitor off: a repository config must not get to start a program here.',
        '    const git = (...args) => execFileSync("git", ["-c", "core.fsmonitor=false", "-C", repo, ...args], { encoding: "utf8" }).trim();',
        '    try {',
        '      const changed = git("status", "--porcelain").split("\\n").filter(Boolean).length;',
        '      const unpushed = Number(git("rev-list", "--count", "--branches", "--not", "--remotes"));',
        '      if (changed || unpushed) {',
        '        console.log(repo + ": " + changed + " uncommitted path(s), " + unpushed + " unpushed commit(s)");',
        '        dirty++;',
        '      }',
        '    } catch (err) {',
        '      console.error("Could not read " + repo + ": " + err.message);',
        '      dirty++;',
        '    }',
        '  }',
        '  console.log("Checked " + repos.length + " repositories, " + dirty + " need attention.");',
        '  if (dirty || !repos.length) process.exitCode = 1;',
        '} catch (err) {',
        '  console.error("Could not scan " + root + ": " + err.message);',
        '  process.exitCode = 1;',
        '}',
        ''
      ].join('\n')
    },
    parameters: [
      {
        key: 'root',
        label: 'Projects folder',
        type: 'string',
        required: true,
        help: 'The folder holding your repositories, written with forward slashes, for example D:/Projects. Only that folder and its direct subfolders are checked, and finding no repository fails the run.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-script-file-integrity',
    name: 'Detect Silent File Corruption (Cronsole)',
    description:
      'Hash every file under a folder and fail the run when a file has different content while its size and modified time are unchanged, which points to disk corruption or tampering. Meant for photo libraries and archives that should not change.',
    runtime: 'node',
    os: 'cross-platform',
    category: 'backup',
    tags: ['cronsole-native', 'script', 'backup', 'integrity', 'checksum'],
    icon: 'ShieldCheck',
    trigger: sched('0 2 1 * *'),
    action: {
      kind: 'script',
      interpreter: 'node',
      body: [
        '// Runs on the machine hosting the Cronsole backend.',
        '// A suspect file keeps its old hash in the manifest, so it keeps failing',
        '// until you restore it or delete its entry.',
        'const fs = require("fs");',
        'const path = require("path");',
        'const crypto = require("crypto");',
        '',
        'const root = "{{root}}";',
        'const manifestPath = path.resolve("{{manifestPath}}");',
        '',
        'function hash(file) {',
        '  const h = crypto.createHash("sha256");',
        '  const buf = Buffer.alloc(1048576);',
        '  const fd = fs.openSync(file, "r");',
        '  try {',
        '    let n;',
        '    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) h.update(buf.subarray(0, n));',
        '  } finally {',
        '    fs.closeSync(fd);',
        '  }',
        '  return h.digest("hex");',
        '}',
        '',
        'try {',
        '  const old = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : {};',
        '  const next = {};',
        '  let checked = 0;',
        '  let bad = 0;',
        '  const walk = (dir) => {',
        '    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {',
        '      const full = path.join(dir, entry.name);',
        '      if (entry.isDirectory()) { walk(full); continue; }',
        '      if (!entry.isFile() || path.resolve(full) === manifestPath) continue;',
        '      const key = path.relative(root, full);',
        '      const prev = Object.prototype.hasOwnProperty.call(old, key) ? old[key] : null;',
        '      try {',
        '        const stat = fs.statSync(full);',
        '        const now = { size: stat.size, mtime: stat.mtimeMs, sha256: hash(full) };',
        '        checked++;',
        '        if (prev && prev.size === now.size && prev.mtime === now.mtime && prev.sha256 !== now.sha256) {',
        '          console.error("Content changed without a new modified time: " + full);',
        '          bad++;',
        '          next[key] = prev;',
        '        } else {',
        '          next[key] = now;',
        '        }',
        '      } catch (err) {',
        '        console.error("Could not read " + full + ": " + err.message);',
        '        bad++;',
        '        if (prev) next[key] = prev;',
        '      }',
        '    }',
        '  };',
        '  walk(root);',
        '  fs.writeFileSync(manifestPath, JSON.stringify(next));',
        '  console.log("Checked " + checked + " file(s), " + bad + " problem(s).");',
        '  if (bad) process.exitCode = 1;',
        '} catch (err) {',
        '  console.error("Integrity check failed: " + err.message);',
        '  process.exitCode = 1;',
        '}',
        ''
      ].join('\n')
    },
    parameters: [
      {
        key: 'root',
        label: 'Folder to verify',
        type: 'string',
        required: true,
        help: 'The folder to hash, written with forward slashes, for example D:/Photos. Every file below it is read on every run, so large trees take a while.'
      },
      {
        key: 'manifestPath',
        label: 'Manifest file',
        type: 'string',
        required: true,
        help: 'Where to keep the recorded hashes, for example D:/logs/photos-hashes.json. Its folder must exist. The first run only records a baseline.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  },
  {
    schemaVersion: '1.0',
    id: 'native-script-github-release-watch',
    name: 'New GitHub Release Watch (Cronsole)',
    description:
      'Check the latest release of a public GitHub repository once a day and fail the run one time when a new tag appears, so an update to a tool you depend on shows up in Cronsole. No token is needed and nothing is downloaded.',
    runtime: 'node',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['cronsole-native', 'script', 'monitoring', 'github', 'releases'],
    icon: 'Bell',
    trigger: sched('0 9 * * *'),
    action: {
      kind: 'script',
      interpreter: 'node',
      body: [
        '// Runs on the machine hosting the Cronsole backend (Node 18+ for fetch).',
        'const fs = require("fs");',
        'const repo = "{{repo}}";',
        'const stateFile = "{{stateFile}}";',
        '',
        '(async () => {',
        '  const res = await fetch("https://api.github.com/repos/" + repo + "/releases/latest", {',
        '    headers: { accept: "application/vnd.github+json", "user-agent": "Cronsole release watch" },',
        '    signal: AbortSignal.timeout(20000)',
        '  });',
        '  if (!res.ok) {',
        '    console.error("GitHub returned " + res.status + " for " + repo + " (404 means no published release or no such repository).");',
        '    process.exitCode = 1;',
        '    return;',
        '  }',
        '  const release = await res.json();',
        '  const last = fs.existsSync(stateFile) ? fs.readFileSync(stateFile, "utf8").trim() : "";',
        '  fs.writeFileSync(stateFile, release.tag_name);',
        '  if (last && last !== release.tag_name) {',
        '    console.error("New release of " + repo + ": " + release.tag_name + " (was " + last + ") " + release.html_url);',
        '    process.exitCode = 1;',
        '  } else {',
        '    console.log("Latest release of " + repo + " is " + release.tag_name + ".");',
        '  }',
        '})().catch((err) => {',
        '  console.error("Release check for " + repo + " failed: " + err.message);',
        '  process.exitCode = 1;',
        '});',
        ''
      ].join('\n')
    },
    parameters: [
      {
        key: 'repo',
        label: 'Repository',
        type: 'string',
        required: true,
        help: 'Written as owner/name, for example nodejs/node. Pre-releases are not counted.'
      },
      {
        key: 'stateFile',
        label: 'State file',
        type: 'string',
        required: true,
        help: 'Where to remember the last tag seen, for example D:/logs/node-release.txt. Its folder must exist, and each watched repository needs its own file.'
      }
    ],
    compatibleTargets: ['cronsole-native']
  }
];

// =====================================================================
// Claude Routines Pack — real Claude Code routines (2026-08-13)
//
// **Not the same thing as the `ai-claude-*` templates above.** Those register a
// *Windows task* that shells out to the Claude Code CLI on your machine; these
// create a **routine**, which Anthropic runs in a cloud environment against the
// repositories you attach. The practical differences: a routine needs no local
// machine to be awake, costs Claude Code subscription usage rather than local
// CPU, and its "command" is a **prompt** — natural language, not argv, so none
// of the no-shell quoting machinery applies or is needed.
//
// **Applying one needs a readable Claude Code session on the machine running the
// backend** (the OAuth door — `services/claudeOAuth.ts`). Without it the Claude
// connector falls back to declared mode, where `create` is a boundary, and the
// Apply modal says so instead of failing at the click. That is why none of these
// is `core`: a template auto-synced into every install should be applicable by
// every install, and this family is applicable only where that session exists.
//
// Prompts avoid quote characters on purpose — the whole-catalog resolvability
// sweep runs every `commandTemplate` through the structured tokenizer, and an
// unbalanced quote is the one thing that trips it.
// =====================================================================
const claudeRoutinesPack: RegistryTemplate[] = [
  {
    schemaVersion: '1.0',
    id: 'claude-routine-issue-triage',
    name: 'Claude Scheduled Task: Issue Triage',
    description:
      'A Claude Code scheduled task that reads new issues each morning, labels them by area and severity, and flags anything that looks like a regression.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['ai', 'claude-code', 'routine', 'github', 'triage'],
    icon: 'ListChecks',
    trigger: sched('0 14 * * 1-5'),
    commandTemplate:
      'Review issues opened in {{repo}} since your last run. For each one: summarize it in a sentence, label it by area and severity, and say whether it looks like a regression of recent work. Post the triage as a comment on each issue. Do not change code.',
    parameters: [
      { key: 'repo', label: 'Repository', type: 'text', default: '', required: true, help: 'The owner/name of the repo to triage. Attach the same repository to the scheduled task so it has a checkout.' }
    ],
    compatibleTargets: ['claude-code']
  },
  {
    schemaVersion: '1.0',
    id: 'claude-routine-dependency-review',
    name: 'Claude Scheduled Task: Dependency Review',
    description:
      'A weekly Claude scheduled task that checks outdated and vulnerable dependencies, and reports which upgrades are safe to take rather than upgrading anything itself.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['ai', 'claude-code', 'routine', 'dependencies', 'security'],
    icon: 'ShieldCheck',
    trigger: sched('0 15 * * 1'),
    commandTemplate:
      'Check the dependencies of {{repo}} for outdated and vulnerable packages. Group them into safe patch upgrades, minor upgrades worth taking, and major upgrades with breaking changes. For each group say what would have to be tested. Report only — do not modify the lockfile.',
    parameters: [
      { key: 'repo', label: 'Repository', type: 'text', default: '', required: true, help: 'The repository to review. Attach it to the scheduled task so the checkout is available.' }
    ],
    compatibleTargets: ['claude-code']
  },
  {
    schemaVersion: '1.0',
    id: 'claude-routine-ci-failure-digest',
    name: 'Claude Scheduled Task: CI Failure Digest',
    description:
      'A weekday Claude scheduled task that reads the last day of failing CI runs, groups them by root cause, and separates real breakage from flakes.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['ai', 'claude-code', 'routine', 'ci', 'tests'],
    icon: 'Siren',
    trigger: sched('0 13 * * 1-5'),
    commandTemplate:
      'Look at the CI runs for {{repo}} over the last 24 hours. Group the failures by likely root cause, separate genuine breakage from flaky tests, and name the commit each one most likely came from. Keep it to the shortest summary that is still actionable.',
    parameters: [
      { key: 'repo', label: 'Repository', type: 'text', default: '', required: true, help: 'The repository whose CI runs to read.' }
    ],
    compatibleTargets: ['claude-code']
  },
  {
    schemaVersion: '1.0',
    id: 'claude-routine-docs-drift',
    name: 'Claude Scheduled Task: Docs Drift Check',
    description:
      'A weekly Claude scheduled task that compares the documentation against the code it describes and lists what has quietly stopped being true.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['ai', 'claude-code', 'routine', 'docs'],
    icon: 'BookOpenCheck',
    trigger: sched('0 16 * * 5'),
    commandTemplate:
      'Compare the documentation under {{docsPath}} in {{repo}} against the code it describes. List every claim that is no longer true, with the file and line that contradicts it, worst first. Ignore wording and style — only report statements a reader would act on and be wrong.',
    parameters: [
      { key: 'repo', label: 'Repository', type: 'text', default: '', required: true, help: 'The repository to check.' },
      { key: 'docsPath', label: 'Docs path', type: 'text', default: 'docs/', required: true, help: 'Repo-relative folder holding the documentation.' }
    ],
    compatibleTargets: ['claude-code']
  },
  {
    schemaVersion: '1.0',
    id: 'claude-routine-standup-digest',
    name: 'Claude Scheduled Task: Standup Digest',
    description:
      'A weekday-morning Claude scheduled task that summarizes what actually landed yesterday — merged work, open reviews, and anything that stalled.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'ai-agent',
    tags: ['ai', 'claude-code', 'routine', 'digest', 'report'],
    icon: 'Newspaper',
    trigger: sched('0 15 * * 1-5'),
    commandTemplate:
      'Summarize activity in {{repo}} since yesterday morning: what merged, what is waiting on review, and what has been open long enough to be stuck. Write it as a short standup update in plain sentences, no bullet lists longer than five items.',
    parameters: [
      { key: 'repo', label: 'Repository', type: 'text', default: '', required: true, help: 'The repository to summarize.' }
    ],
    compatibleTargets: ['claude-code']
  },
  {
    schemaVersion: '1.0',
    id: 'claude-routine-release-notes',
    name: 'Claude Scheduled Task: Release Notes Draft',
    description:
      'A weekly Claude scheduled task that turns everything merged since a release tag into a draft set of release notes written for the people who use the software, rather than the people who wrote it.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['ai', 'claude-code', 'routine', 'release', 'changelog'],
    icon: 'Tag',
    trigger: sched('0 16 * * 4'),
    commandTemplate:
      'Read the pull requests and commits merged into {{repo}} since the tag {{sinceTag}}. Draft release notes grouped into new features, fixes, and breaking changes, each entry one sentence describing what changed for someone using the software, with the pull request or commit it came from. Leave out refactors and internal chores that change nothing a user can observe. Write the draft only — do not tag a release, edit the changelog, or push anything.',
    parameters: [
      { key: 'repo', label: 'Repository', type: 'text', default: '', required: true, help: 'The owner/name of the repository to read. Attach the same repository to the scheduled task so it has a checkout.' },
      { key: 'sinceTag', label: 'Since tag', type: 'text', default: '', required: true, help: 'The release tag the notes start after, e.g. v1.4.0. Everything merged after it is considered.' }
    ],
    compatibleTargets: ['claude-code']
  },
  {
    schemaVersion: '1.0',
    id: 'claude-routine-license-compliance',
    name: 'Claude Scheduled Task: License Compliance Check',
    description:
      'A Claude scheduled task that reviews the licenses of dependencies added or changed in a repository and flags anything copyleft, unapproved, or missing a license entirely, so a legal problem is caught before it ships rather than during an audit.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['ai', 'claude-code', 'routine', 'dependencies', 'compliance'],
    icon: 'Scale',
    trigger: sched('0 15 * * 3'),
    commandTemplate:
      'Review the dependencies added or changed in {{repo}} since your last run. For each one, identify its license. Treat {{approvedLicenses}} as pre-approved and flag anything outside that list, anything copyleft, and anything missing a license entirely. Group the findings into clear, flagged, and needs review. Report only — do not modify the lockfile or remove a dependency.',
    parameters: [
      { key: 'repo', label: 'Repository', type: 'text', default: '', required: true, help: 'The owner/name of the repository to review. Attach the same repository to the scheduled task so it has a checkout.' },
      { key: 'approvedLicenses', label: 'Approved licenses', type: 'text', default: 'MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC', required: true, help: 'Comma-separated list of licenses that need no review. Anything outside this list is flagged.' }
    ],
    compatibleTargets: ['claude-code']
  },
  {
    schemaVersion: '1.0',
    id: 'claude-routine-stale-branch-sweep',
    name: 'Claude Scheduled Task: Stale Branch Sweep',
    description:
      'A weekly Claude scheduled task that lists remote branches with no commits in a configurable window and reports which look safe to delete, so a repository does not accumulate branches nobody remembers opening.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['ai', 'claude-code', 'routine', 'git', 'hygiene'],
    icon: 'GitBranch',
    trigger: sched('0 16 * * 3'),
    commandTemplate:
      'List every remote branch in {{repo}} with no commits in the last {{staleDays}} days. For each one say who authored the last commit, how old it is, and whether it has an open pull request. Recommend which look safe to delete and which to keep, with one sentence of reasoning each. Report only — do not delete a branch or push anything.',
    parameters: [
      { key: 'repo', label: 'Repository', type: 'text', default: '', required: true, help: 'The owner/name of the repository to sweep. Attach the same repository to the scheduled task so it has a checkout.' },
      { key: 'staleDays', label: 'Stale after (days)', type: 'number', default: '90', required: true, help: 'Branches with no commits in this many days are reported as stale.' }
    ],
    compatibleTargets: ['claude-code']
  },
  {
    schemaVersion: '1.0',
    id: 'claude-routine-flaky-test-report',
    name: 'Claude Scheduled Task: Flaky Test Report',
    description:
      'A weekly Claude scheduled task that reads recent CI runs, finds tests that failed and then passed on a retry or a later commit with no relevant change, and ranks them by how often they flip, so intermittent failures get fixed instead of re-run.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['ai', 'claude-code', 'routine', 'ci', 'testing'],
    icon: 'FlaskConical',
    trigger: sched('0 14 * * 4'),
    commandTemplate:
      'Look at the CI runs on {{repo}} from the last {{windowDays}} days. Identify tests that failed on one run and passed on a retry or a later run without a change that explains it. Rank them by how many times they flipped, and for each give the test name, the flip count, the most recent failing run, and one sentence on the likely cause. Report only — do not edit a test, re-run a job, or push anything.',
    parameters: [
      { key: 'windowDays', label: 'Window (days)', type: 'number', default: '14', required: true, help: 'How far back to read CI runs. A longer window finds rarer flakes but costs more to read.' },
      { key: 'repo', label: 'Repository', type: 'text', default: '', required: true, help: 'The owner/name of the repository to review. Attach the same repository to the scheduled task so it has a checkout.' }
    ],
    compatibleTargets: ['claude-code']
  },
  {
    schemaVersion: '1.0',
    id: 'claude-routine-todo-backlog',
    name: 'Claude Scheduled Task: TODO Backlog Digest',
    description:
      'A weekly Claude scheduled task that finds TODO, FIXME and HACK comments added or still open in a repository, groups them by area, and ranks the ones that look risky, so deferred work is a list someone reads instead of comments nobody revisits.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['ai', 'claude-code', 'routine', 'hygiene', 'backlog'],
    icon: 'ListTodo',
    trigger: sched('0 15 * * 1'),
    commandTemplate:
      'Search {{repo}} for TODO, FIXME, HACK and XXX comments. Group them by directory, note which ones were added since your last run, and rank the ten that look most likely to cause a bug or block a release, with the file, the line and one sentence of reasoning each. Report only — do not edit any file or open an issue.',
    parameters: [
      { key: 'repo', label: 'Repository', type: 'text', default: '', required: true, help: 'The owner/name of the repository to search. Attach the same repository to the scheduled task so it has a checkout.' }
    ],
    compatibleTargets: ['claude-code']
  }
];

/**
 * Gemini API triggers -- a prompt Google runs on a schedule, on its own managed
 * agent, in a sandbox.
 *
 * Their own family rather than extra targets on the Claude routines above, for
 * the reason those are their own family: same shape on the card, different
 * execution model. A Claude routine gets a repository checkout and no tool
 * grant; a Gemini trigger gets no checkout and a grant that IS half the
 * template -- an agent told to email a digest with no `mcp_server` runs to
 * `completed` and mails nothing. Listing both as compatible targets would put a
 * prompt on a platform it is wrong for.
 *
 * **The three rules in every prompt here were each paid for by a failed run**
 * (see ROADMAP > Gemini usability): never offer a choice, because nobody
 * answers a question at 07:00; always say to report failure explicitly, because
 * an agent that cannot finish a step narrates success instead; and name the
 * output, because `completed` only means the agent finished its turn.
 *
 * Extended rather than `core`, like the Claude routines: the platform is a
 * `v1beta` preview and needs an API key on the connection, so these are browsed
 * and imported rather than auto-synced into every fresh install.
 */
const geminiTriggersPack: RegistryTemplate[] = [
  {
    schemaVersion: '1.0',
    id: 'gemini-daily-email-digest',
    name: 'Trigger: Daily Digest by Email',
    description:
      'A Gemini trigger that researches a topic every morning and emails the digest through one of your saved MCP servers -- the credential stays on the connection and is never retyped.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'ai-agent',
    tags: ['ai', 'gemini', 'trigger', 'digest', 'email'],
    icon: 'Mail',
    trigger: sched('0 11 * * 1-5'),
    commandTemplate:
      'Research {{topic}} and write a digest of what changed in the last 24 hours. Keep it to the {{length}} form: the developments that matter, one sentence each, with the source link. Then email it to {{recipient}} with the subject "{{topic}} digest" using the email tool available to you. Do not ask which stories to include or which address to use, both are given above. If the research or the send fails, say so explicitly in your final message and name the step that failed rather than summarizing what you would have sent.',
    parameters: [
      { key: 'topic', label: 'Topic', type: 'text', default: '', required: true, help: 'What to research each morning, e.g. Postgres release notes and CVEs.' },
      { key: 'length', label: 'Digest length', type: 'select', options: ['short', 'detailed'], default: 'short', required: true, help: 'How much detail to include.' },
      { key: 'recipient', label: 'Send to', type: 'text', default: '', required: true, help: 'The address the digest is emailed to.' },
      { key: 'mailServer', label: 'Email MCP server', type: 'text', default: 'resend', required: true, help: 'The name of a saved MCP server on your Gemini connection that can send mail. Save one on the Sources tab first -- the token lives there, not in this template.' }
    ],
    agentTools: [
      { type: 'google_search' },
      { type: 'url_context' },
      { type: 'mcp_server', preset: '{{mailServer}}' }
    ],
    compatibleTargets: ['gemini']
  },
  {
    schemaVersion: '1.0',
    id: 'gemini-weekly-repo-report',
    name: 'Trigger: Weekly Repo Report',
    description:
      'A Gemini trigger that reads a public repository once a week and reports what shipped, what stalled, and what a user of the project would notice.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'dev-workflow',
    tags: ['ai', 'gemini', 'trigger', 'report', 'github'],
    icon: 'GitBranch',
    trigger: sched('0 15 * * 1'),
    commandTemplate:
      'Read {{repoUrl}} and report on the last seven days: what merged, what is still open and has stopped moving, and any release or breaking change a user of the project would notice. Write it as short plain sentences grouped under those three headings, each entry with the pull request or issue it came from. Judge staleness by the dates on the page rather than asking what counts as stalled. If the repository cannot be read, say that explicitly instead of reporting an empty week.',
    parameters: [
      { key: 'repoUrl', label: 'Repository URL', type: 'text', default: '', required: true, help: 'The public repository to read, e.g. https://github.com/owner/name.' }
    ],
    agentTools: [
      { type: 'url_context' },
      { type: 'google_search' }
    ],
    compatibleTargets: ['gemini']
  },
  {
    schemaVersion: '1.0',
    id: 'gemini-page-watch',
    name: 'Trigger: Page Watch',
    description:
      'A Gemini trigger that reads one page every day and reports only what changed since yesterday -- a pricing page, a status page, a changelog.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'monitoring',
    tags: ['ai', 'gemini', 'trigger', 'monitoring', 'watch'],
    icon: 'Eye',
    trigger: sched('0 13 * * *'),
    commandTemplate:
      'Read {{pageUrl}} and describe what changed since your previous run, paying attention to {{watchFor}}. Report the changes only. If nothing relevant changed, say no change in one line rather than restating the page, and quote the old and new wording for anything that did change. If the page could not be loaded, say so explicitly: an unreachable page is not the same as an unchanged one.',
    parameters: [
      { key: 'pageUrl', label: 'Page URL', type: 'text', default: '', required: true, help: 'The page to watch, e.g. a pricing, status or changelog page.' },
      { key: 'watchFor', label: 'Watch for', type: 'text', default: 'prices, plan limits and anything marked new or deprecated', required: true, help: 'What on the page matters, so an unrelated edit is not reported as news.' }
    ],
    agentTools: [
      { type: 'url_context' }
    ],
    compatibleTargets: ['gemini']
  },
  {
    schemaVersion: '1.0',
    id: 'gemini-weekly-slack-digest',
    name: 'Trigger: Weekly Digest to Slack',
    description:
      'A Gemini trigger that researches a topic every week and posts the digest to a Slack channel through one of your saved MCP servers -- a chat-first alternative to the daily email digest.',
    runtime: 'ai-prompt',
    os: 'cross-platform',
    category: 'ai-agent',
    tags: ['ai', 'gemini', 'trigger', 'digest', 'slack'],
    icon: 'MessageSquare',
    trigger: sched('0 12 * * 1'),
    commandTemplate:
      'Research {{topic}} and write a digest of what changed in the last seven days. Keep it to the {{length}} form: the developments that matter, one sentence each, with the source link. Then post it to Slack using the Slack tool available to you. Do not ask which stories to include, that judgment call already belongs to you. If the research or the post fails, say so explicitly in your final message and name the step that failed rather than summarizing what you would have posted.',
    parameters: [
      { key: 'topic', label: 'Topic', type: 'text', default: '', required: true, help: 'What to research each week, e.g. competitor product launches.' },
      { key: 'length', label: 'Digest length', type: 'select', options: ['short', 'detailed'], default: 'short', required: true, help: 'How much detail to include.' },
      { key: 'slackServer', label: 'Slack MCP server', type: 'text', default: 'slack', required: true, help: 'The name of a saved MCP server on your Gemini connection that can post to Slack. Save one on the Sources tab first -- the token lives there, not in this template.' }
    ],
    agentTools: [
      { type: 'google_search' },
      { type: 'url_context' },
      { type: 'mcp_server', preset: '{{slackServer}}' }
    ],
    compatibleTargets: ['gemini']
  }
];

/** The full bundled catalog: core (auto-synced) + extended (gallery/import-only), Registry v1 shape. */
export const bundledCatalog: RegistryTemplate[] = [
  ...patterns,
  ...devPack,
  ...aiPack,
  ...starters,
  ...extendedPack,
  ...nativePack,
  ...nativeScriptCheckPack,
  ...claudeRoutinesPack,
  ...geminiTriggersPack
];
