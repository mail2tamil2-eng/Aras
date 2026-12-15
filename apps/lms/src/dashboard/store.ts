import * as React from 'react';

type LoadState = 'loading' | 'ready' | 'error';

/** Fake request for the dashboard demo: 600 ms, or an error when the URL hash has `?fail`. */
export function useDashboardLoad() {
  const [state, setState] = React.useState<LoadState>('loading');
  const load = React.useCallback(() => {
    setState('loading');
    const fail = window.location.hash.includes('fail');
    const t = window.setTimeout(() => setState(fail ? 'error' : 'ready'), 600);
    return () => window.clearTimeout(t);
  }, []);
  React.useEffect(() => load(), [load]);
  return { state, reload: load };
}

export const formatHours = (h: number) => {
  const hrs = Math.floor(h);
  const min = Math.round((h - hrs) * 60);
  return min ? `${hrs}h ${min}m` : `${hrs}h`;
};
export const num = (n: number) => n.toLocaleString('en-GB');
export const pct = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0);
