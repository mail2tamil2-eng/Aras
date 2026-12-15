import * as React from 'react';

/** Tiny hash router: enough for a static demo, no server rewrites needed. */
export function useHashPath() {
  const read = () => window.location.hash.replace(/^#/, '').split('?')[0] || '/';
  const [path, setPath] = React.useState(read);
  React.useEffect(() => {
    const onChange = () => {
      setPath(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return path;
}

export const go = (path: string) => {
  window.location.hash = path;
};
