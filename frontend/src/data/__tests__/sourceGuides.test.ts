import { describe, it, expect } from 'vitest';

/**
 * **Every source guide opens the same way** (2026-11-07).
 *
 * A reader comparing two sources should find the same three sections in the
 * same place, and the capabilities table should ask every source the same
 * questions in the same order. This is the standard
 * `docs/contributing/Adding_A_Source.md` › *The source's guide* describes.
 *
 * The guides are pages on the docs site (`registry-site/docs/`), so this reads the
 * rendered HTML: headings are `<h2>`, tables are `<table>`, and the converter
 * strips emoji from headings but keeps the ✅ ⚠️ ❌ marks in the table cells.
 *
 * `SOURCE_PAGES` lists the pages that are source guides. It is listed rather than
 * globbed because the folder also holds the other guides, and the **count** is
 * asserted below, so a source added without a page (or a page without its entry)
 * fails here.
 * It checks the shape, not the claims: whether a ✅ is still true is the
 * connector's business, and updating the table is a §11a mirror-surface step.
 */
const guides = import.meta.glob('../../../../registry-site/docs/*.html', {
  query: '?raw',
  import: 'default',
  eager: true
}) as Record<string, string>;

const SOURCE_PAGES = [
  'windows-task-scheduler',
  'cronsole-native',
  'claude-code',
  'gemini-triggers',
  'github-actions',
  'vercel-cron',
  'n8n'
];

const OPENING_SECTIONS = ['Best for', 'Capabilities at a glance', 'When to use something else'];

/** The rows every capabilities table asks, in this order. A source may add rows after them. */
const CAPABILITY_ROWS = [
  'Where it runs',
  'Runs while Cronsole is off',
  'Setup',
  'Schedules',
  'Sync',
  'Run now',
  'Create',
  'Enable / disable',
  'Edit schedule',
  'Edit what it runs',
  'Delete',
  'Run history',
  'Health',
  'Credentials'
];

const sources = Object.entries(guides).filter(([path]) =>
  SOURCE_PAGES.includes(path.split('/').pop()!.replace(/\.html$/, ''))
);

/** The `<h2>` headings of a page, in order, as plain text. */
const h2s = (doc: string) => [...doc.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(m => m[1]);

/** The body of one `<h2>` section: from its heading to the next one. */
function section(doc: string, heading: string): string {
  const start = doc.search(new RegExp(`<h2[^>]*>${heading}</h2>`));
  if (start < 0) return '';
  const next = doc.indexOf('<h2', start + 1);
  return doc.slice(start, next < 0 ? undefined : next);
}

describe('source guides follow one layout', () => {
  it('finds the guides', () => {
    expect(sources.length).toBe(SOURCE_PAGES.length);
  });

  for (const [path, raw] of sources) {
    const name = path.split('/').pop();
    const doc = raw.replace(/\r\n/g, '\n');

    describe(name!, () => {
      it('opens with Best for, Capabilities at a glance and When to use something else', () => {
        expect(h2s(doc).slice(0, 3)).toEqual(OPENING_SECTIONS);
      });

      it('lists automations in its Best for table', () => {
        const best = section(doc, OPENING_SECTIONS[0]);
        expect(best).toMatch(/<th[^>]*>Automation<\/th>\s*<th[^>]*>Why it belongs here<\/th>/);
        const rows = best.split('<tbody>')[1]?.match(/<tr>/g) ?? [];
        expect(rows.length).toBeGreaterThanOrEqual(2);
      });

      it('asks the standard capability questions, in order, before any of its own', () => {
        const caps = section(doc, OPENING_SECTIONS[1]);
        expect(caps).toMatch(/<th[^>]*><\/th>\s*<th[^>]*>Can it\?<\/th>\s*<th[^>]*>Details<\/th>/);
        const asked = [...caps.matchAll(/<td[^>]*><strong>(.+?)<\/strong><\/td>\s*<td[^>]*>(.*?)<\/td>/g)];
        expect(asked.slice(0, CAPABILITY_ROWS.length).map(m => m[1])).toEqual(CAPABILITY_ROWS);
        for (const [, row, mark] of asked) {
          // The marks the Markdown tables used: ✅ ⚠️ ❌ and — (does not apply). \uFE0F is the emoji selector.
          const bare = mark.replace(/\uFE0F/g, '').trim();
          expect(['✅', '⚠', '❌', '—'], `${row}: "${mark}"`).toContain(bare);
        }
        expect(asked.map(m => m[1])).toContain('Templates');
      });
    });
  }
});
