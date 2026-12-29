import { useSyncExternalStore } from 'react';

const query = window.matchMedia('(prefers-reduced-motion: reduce)');

function listen(changed: () => void) {
  query.addEventListener('change', changed);
  return () => query.removeEventListener('change', changed);
}

/** True for visitors who asked their device for less motion. */
export const useCalm = () => useSyncExternalStore(listen, () => query.matches);
