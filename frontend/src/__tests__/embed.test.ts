import { describe, expect, it, vi } from 'vitest';
import { embedParent, parentOrigin, shellKey, shellTheme, tellShell } from '../utils/embed';
import { parseFrameAncestors } from '../utils/frameAncestors';

const HUB = 'http://localhost:4273';
const fakeParent = () => ({ postMessage: vi.fn() }) as unknown as Window & { postMessage: ReturnType<typeof vi.fn> };
const fakeWin = (parent: Window | 'self', search: string) => {
  const win = { location: { search } } as unknown as Window & { parent: Window };
  win.parent = parent === 'self' ? win : parent;
  return win;
};

describe('suite embed contract', () => {
  it('parses VITE_FRAME_ANCESTORS to origins and drops anything else', () => {
    expect(parseFrameAncestors(' http://localhost:4273/ , *, javascript:alert(1);x, http://127.0.0.1:4273')).toEqual([
      HUB,
      'http://127.0.0.1:4273',
    ]);
    expect(parseFrameAncestors(undefined)).toEqual([]);
  });

  it('embeds only when framed and asked to', () => {
    const parent = fakeParent();
    expect(embedParent(fakeWin(parent, '?embed=1'))).toBe(parent);
    expect(embedParent(fakeWin(parent, '?view=mine'))).toBeNull();
    expect(embedParent(fakeWin('self', '?embed=1'))).toBeNull();
  });

  it('posts versioned messages to each listed origin and nowhere without a list', () => {
    const parent = fakeParent();
    tellShell(parent, { type: 'ready', app: 'cronsole' }, [HUB]);
    expect(parent.postMessage).toHaveBeenCalledWith({ suite: 1, contract: 2, type: 'ready', app: 'cronsole' }, HUB);
    tellShell(parent, { type: 'route', path: '/' }, []);
    expect(parent.postMessage).toHaveBeenCalledTimes(1);
  });

  it("posts once, to the parent's own origin, when the browser names it", () => {
    const SUITE = 'http://localhost:9005';
    const parent = fakeParent();
    tellShell(parent, { type: 'badge', count: 2, label: 'failing tasks' }, [HUB, SUITE], SUITE);
    expect(parent.postMessage).toHaveBeenCalledTimes(1);
    expect(parent.postMessage).toHaveBeenCalledWith({ suite: 1, contract: 2, type: 'badge', count: 2, label: 'failing tasks' }, SUITE);
    tellShell(parent, { type: 'route', path: '/' }, [HUB], 'http://evil.test');
    expect(parent.postMessage).toHaveBeenCalledTimes(1);

    const win = (ancestor: string | undefined, referrer: string) =>
      ({ location: { ancestorOrigins: ancestor === undefined ? undefined : [ancestor] }, document: { referrer } }) as unknown as Window;
    expect(parentOrigin(win(SUITE, ''))).toBe(SUITE);
    expect(parentOrigin(win(undefined, `${SUITE}/`))).toBe(SUITE);
    expect(parentOrigin(win('null', ''))).toBeNull();
    expect(parentOrigin(win(undefined, ''))).toBeNull();
  });

  it("hands the shell its shortcuts and nothing else", () => {
    const k = (code: string, mods: Partial<Record<'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey', boolean>> = { altKey: true }) =>
      shellKey({ altKey: false, ctrlKey: false, metaKey: false, shiftKey: false, code, ...mods });
    expect(k('KeyS')).toBe('s');
    expect(k('Digit0')).toBe('0');
    expect(k('Digit5')).toBe('5');
    expect(k('KeyS', {})).toBeNull();
    expect(k('Digit1', { altKey: true, ctrlKey: true })).toBeNull();
    expect(k('Digit1', { altKey: true, shiftKey: true })).toBeNull();
    expect(k('ArrowUp')).toBeNull();
    expect(k('Numpad1')).toBeNull();
  });

  it('takes a theme only from the parent, at a listed origin', () => {
    const parent = fakeParent();
    const msg = (init: { source?: unknown; origin?: string; data?: unknown }) =>
      ({ source: parent, origin: HUB, data: { suite: 1, type: 'theme', value: 'light' }, ...init }) as unknown as MessageEvent;
    expect(shellTheme(msg({}), parent, [HUB])).toBe('light');
    expect(shellTheme(msg({ origin: 'http://evil.test' }), parent, [HUB])).toBeNull();
    expect(shellTheme(msg({ source: fakeParent() }), parent, [HUB])).toBeNull();
    expect(shellTheme(msg({ data: { suite: 1, type: 'theme', value: 'dracula' } }), parent, [HUB])).toBeNull();
    expect(shellTheme(msg({}), null, [HUB])).toBeNull();
  });
});
