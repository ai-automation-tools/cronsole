import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { useTheme } from '../hooks/useTheme';
import { EMBED_PARENT, shellKey, shellTheme, tellShell } from '../utils/embed';

/**
 * Inside the suite shell (`?embed=1` in a frame): says `ready` once, reports every
 * route change, applies the shell's theme, and hands the shell its shortcuts. Renders nothing, and does nothing
 * standalone. Mounted above `AuthGate`, so the login screen is embedded too.
 */
export function SuiteEmbed() {
  const { pathname, search } = useLocation();
  const { setTheme } = useTheme();

  useEffect(() => {
    if (!EMBED_PARENT) return;
    tellShell(EMBED_PARENT, { type: 'ready', app: 'cronsole' });
    const onMessage = (e: MessageEvent) => {
      const theme = shellTheme(e, EMBED_PARENT);
      if (theme) setTheme(theme);
    };
    const onKey = (e: KeyboardEvent) => {
      const key = shellKey(e);
      if (!key) return;
      e.preventDefault();
      tellShell(EMBED_PARENT, { type: 'key', key });
    };
    window.addEventListener('message', onMessage);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('keydown', onKey);
    };
  }, [setTheme]);

  useEffect(() => {
    if (EMBED_PARENT) tellShell(EMBED_PARENT, { type: 'route', path: pathname + search });
  }, [pathname, search]);

  return null;
}
