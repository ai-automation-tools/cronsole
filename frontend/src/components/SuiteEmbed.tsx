import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { useTaskHealthTiers } from '../hooks/useTaskHealthTiers';
import { useTheme } from '../hooks/useTheme';
import type { Task } from '../types';
import { EMBED_PARENT, shellKey, shellTheme, tellShell } from '../utils/embed';
import { BUILTIN_VIEWS } from '../utils/savedViews';
import { applyTaskFilters } from '../utils/taskFilters';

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

const FAILURES = BUILTIN_VIEWS.find(v => v.id === 'failures')!.filters;

/**
 * Inside the suite shell: the count on the "Failures" view, sent as a `badge` for
 * Cronsole's button, so a failing task shows from any app. Sent only once the
 * health scan has answered (no count is not zero) and again whenever it changes.
 * Mounted in the dashboard, behind `AuthGate`: the scan needs a session.
 */
export function SuiteBadge({ tasks }: { tasks: Task[] | undefined }) {
  const { tiers } = useTaskHealthTiers(EMBED_PARENT !== null);
  // Failures has no date filter, so the timezone changes nothing here.
  const count = tasks && tiers ? applyTaskFilters(tasks, FAILURES, { now: new Date(), timezone: 'utc', tiers }).length : null;

  useEffect(() => {
    if (count !== null) tellShell(EMBED_PARENT, { type: 'badge', count, label: count === 1 ? 'failing task' : 'failing tasks' });
  }, [count]);

  return null;
}
