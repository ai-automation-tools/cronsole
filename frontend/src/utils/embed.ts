import { parseFrameAncestors } from './frameAncestors';

/**
 * The suite embed contract, v2. Opened as `?embed=1` inside a frame (a Project Hub
 * tab, the suite shell), Cronsole hides the chrome the shell replaces (the brand
 * mark and the Light / Dark switch), tells the shell when it's ready and where it
 * is, and takes the shell's theme. Standalone, `?embed=1` does nothing.
 *
 * v2 adds `key`: the shell's shortcuts (Alt+S, Alt+0…9) pressed inside the app
 * go to the shell instead, so they work wherever the keyboard focus is; and
 * `badge`: the number of failing tasks, shown on Cronsole's button in the shell.
 *
 * Messages carry `suite: 1` and `contract: 2`, and go only to the origins in
 * `VITE_FRAME_ANCESTORS`, the same list the dev server sends as CSP frame-ancestors,
 * and of those only to the parent's own origin when the browser names it.
 * Unset, the chrome still hides but nothing is posted or accepted: unlike the
 * header, an empty list here can't mean "anyone".
 */
export const SUITE_ORIGINS: readonly string[] = parseFrameAncestors(import.meta.env.VITE_FRAME_ANCESTORS);

export type ShellMessage =
  | { type: 'ready'; app: 'cronsole' }
  | { type: 'route'; path: string }
  | { type: 'key'; key: string }
  | { type: 'badge'; count: number; label: string };

/** The shell shortcut in a key press (Alt+S → 's', Alt+0…9 → the digit), or null. */
export function shellKey(e: Pick<KeyboardEvent, 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'code'>): string | null {
  if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return null;
  if (e.code === 'KeyS') return 's';
  return /^Digit\d$/.test(e.code) ? e.code.slice(5) : null;
}

/** The window to talk to: the parent when framed with `?embed=1`, otherwise null. */
export function embedParent(win: Window = window): Window | null {
  return win.parent !== win && new URLSearchParams(win.location.search).get('embed') === '1' ? win.parent : null;
}

/**
 * The framing page's origin, when the browser says: Chromium and Safari list it in
 * `ancestorOrigins`, Firefox only in the referrer (Suite and the hub send at least the origin).
 */
export function parentOrigin(win: Window = window): string | null {
  const ancestor = win.location.ancestorOrigins?.[0];
  if (ancestor && ancestor !== 'null') return ancestor;
  try {
    return new URL(win.document.referrer).origin;
  } catch {
    return null;
  }
}

export function tellShell(
  parent: Window | null,
  msg: ShellMessage,
  origins: readonly string[] = SUITE_ORIGINS,
  known: string | null = PARENT_ORIGIN
) {
  // A target origin the parent doesn't have drops the message with a console warning, so the
  // message goes to the parent's own origin when it is listed. Unknown, each listed one is tried.
  const targets = known ? origins.filter(o => o === known) : origins;
  for (const origin of targets) parent?.postMessage({ suite: 1, contract: 2, ...msg }, origin);
}

/** The theme in a shell's message, or null for anything else or from anyone else. */
export function shellTheme(e: MessageEvent, parent: Window | null, origins: readonly string[] = SUITE_ORIGINS): 'light' | 'dark' | null {
  if (!parent || e.source !== parent || !origins.includes(e.origin)) return null;
  const d = e.data as { suite?: unknown; type?: unknown; value?: unknown } | null;
  return d?.suite === 1 && d.type === 'theme' && (d.value === 'light' || d.value === 'dark') ? d.value : null;
}

export const EMBED_PARENT = embedParent();
export const PARENT_ORIGIN = EMBED_PARENT ? parentOrigin() : null;
export const EMBED = EMBED_PARENT !== null;
