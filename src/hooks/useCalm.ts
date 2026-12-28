import { useSyncExternalStore } from 'react';

const KEY = 'storm-paused';
const listeners = new Set<() => void>();

/** The visitor's own choice, if they made one. */
export const savedCalm = () => {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === null ? null : saved === 'yes';
  } catch {
    return null; // Storage is blocked.
  }
};

const read = () => {
  const saved = savedCalm();
  return saved ?? window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};
let calm = read();

/** Whether the storm is paused. Starts from the system's reduced motion setting. */
export function useCalm() {
  const value = useSyncExternalStore(
    (listen) => {
      listeners.add(listen);
      return () => listeners.delete(listen);
    },
    () => calm,
  );
  const set = (next: boolean, save = true) => {
    calm = next;
    try {
      if (save) localStorage.setItem(KEY, next ? 'yes' : 'no');
    } catch {
      // Not saved, but it still applies to this visit.
    }
    listeners.forEach((l) => l());
  };
  return [value, set] as const;
}
