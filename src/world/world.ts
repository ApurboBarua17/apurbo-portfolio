import type { WorldPage } from './city';
import type { Engine } from './engine';

// Pages talk to the city through this. Calls made before it has loaded are kept.
let engine: Engine | null = null;
let page: WorldPage = 'home';
let focus: number | null = null;
let timer = 0;
const listeners = new Set<() => void>();

export const world = {
  get page() {
    return page;
  },
  get target() {
    return focus;
  },
  listen(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  connect(next: Engine | null) {
    engine = next;
    engine?.setPage(page);
    engine?.setFocus(focus);
  },
  show(next: WorldPage) {
    window.clearTimeout(timer);
    page = next;
    focus = null;
    engine?.setPage(next);
    listeners.forEach((l) => l());
  },
  /** Points the city at one item. With `strike`, lightning hits it once the camera has turned there. */
  focus(index: number | null, strike = false) {
    window.clearTimeout(timer);
    focus = index;
    engine?.setFocus(index);
    if (strike && index !== null) timer = window.setTimeout(() => engine?.strike(index), 900);
  },
  strike(index?: number) {
    engine?.strike(index);
  },
  strikeAt(x: number, y: number) {
    engine?.strikeAt(x, y);
  },
  /** Stops drawing while solid page sections hide the city. */
  hide(on: boolean) {
    engine?.pause(on);
  },
};
