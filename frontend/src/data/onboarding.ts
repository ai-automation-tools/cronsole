/**
 * Onboarding content surfaced in the Help Center (and the first-run banner).
 *
 * Kept as data (not inlined in the modal) so the getting-started walkthrough and
 * the guide links stay easy to edit. The walkthrough is self-contained in-app;
 * the guide links deep-link to the fuller docs in the repo.
 *
 * The per-control `?` topics live in `help.ts` alongside these; both build their
 * URLs from `docs.ts`, which is also where the note about these links being a
 * checked mirror surface lives.
 */

import { DOCS_BASE } from './docs';

export interface OnboardingStep {
  /** Emoji shown as the step marker. */
  icon: string;
  title: string;
  body: string;
  /** Optional "read more" deep-link for this step. */
  link?: { label: string; url: string };
}

/** The 4-step getting-started walkthrough: pick a source → add tasks → manage → templates. */
export const GETTING_STARTED_STEPS: OnboardingStep[] = [
  {
    icon: '🔌',
    title: 'Pick where your tasks live',
    body:
      "Cronsole shows tasks from several schedulers, called sources. Two need no setup: Windows Task Scheduler, " +
      "read through a small agent on this machine, and Cronsole's own jobs, which the backend runs itself. " +
      "The source list on the left has a dot beside each connected source; hover it for the state. " +
      "Explore sources, at the bottom of that list, adds GitHub Actions, n8n, Claude and the rest. " +
      "On Windows and the dot is not green? Start the agent.",
    link: { label: 'Windows Agent Setup Guide', url: `https://cronsole.ai-automation-tools.dev/docs/agent-setup.html` }
  },
  {
    icon: '📥',
    title: 'Add & categorize your tasks',
    body:
      "Open Sync › Add tasks from this machine to see your existing Windows Task Scheduler folders and " +
      "pick which to bring in — nothing is created, those tasks already run. " +
      "No Windows agent? New Task creates a job Cronsole runs itself. " +
      "Cronsole infers a category from each task's folder path (a task under \\Monitoring\\ becomes \"Monitoring\"); " +
      "rename a category anytime by clicking its label on a card."
  },
  {
    icon: '▶️',
    title: 'Run & manage',
    body:
      "Open any task to Run Now, edit its schedule or command, enable/disable it, or delete it — " +
      "all from Cronsole, no Task Scheduler needed. Failed runs are flagged on the card, and Run History shows the log."
  },
  {
    icon: '🧩',
    title: 'Use & grow templates',
    body:
      "The Templates tab has ready-to-use starters — fill in the blanks and Cronsole creates a real scheduled task. " +
      "Save a real task as a template, or import and export template JSON to share. " +
      "A small curated set syncs from the hosted registry on its own; the rest of the catalog is there to browse when you want it.",
    link: { label: 'Template catalog guide', url: `${DOCS_BASE}/docs/reports/templates/Templates.md` }
  }
];

export interface HelpLink {
  label: string;
  description: string;
  url: string;
}

/** Full guides + reference docs, linked from the Help Center. */
export const HELP_GUIDES: HelpLink[] = [
  {
    label: 'UI User Guide',
    description: 'Every screen in order — dashboard, task details, categories, templates, sources',
    url: `https://cronsole.ai-automation-tools.dev/docs/ui-guide.html`
  },
  {
    label: 'Sources',
    description: 'Every source in one table, with a guide for each: what Cronsole can do there, and what it will not',
    url: `https://cronsole.ai-automation-tools.dev/docs/sources.html`
  },
  {
    label: 'Windows Agent Setup Guide',
    description: 'Install, verify, and troubleshoot the local agent',
    url: `https://cronsole.ai-automation-tools.dev/docs/agent-setup.html`
  },
  {
    label: 'Template Catalog',
    description: 'How templates work + the parameter model',
    url: `${DOCS_BASE}/docs/reports/templates/Templates.md`
  },
  {
    label: 'Template Gallery',
    description: 'The public catalog Cronsole fetches — browse and import',
    url: 'https://cronsole.ai-automation-tools.dev/'
  }
];
