import type { Engine } from './engine';
import type { WorldPage } from './places';

// Pages talk to the city through this. Calls made before it has loaded are kept.
let engine: Engine | null = null;
let page: WorldPage = 'home';
let focus: number | null = null;
let at: [shot: number, build: number] = [0, 0];
let resting = false;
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
    engine?.scroll(...at);
    engine?.pause(resting);
  },
  show(next: WorldPage) {
    page = next;
    focus = null;
    at = [0, 0];
    engine?.setPage(next);
    listeners.forEach((l) => l());
  },
  /** Tells the city where on the page the visitor is, counted in shots: once for the camera, once for the construction. */
  scroll(shot: number, build: number) {
    at = [shot, build];
    engine?.scroll(shot, build);
  },
  /** Lights up one item. */
  focus(index: number | null) {
    focus = index;
    engine?.setFocus(index);
  },
  strike(index?: number) {
    engine?.strike(index);
  },
  strikeAt(x: number, y: number) {
    engine?.strikeAt(x, y);
  },
  /** Holds the city still while a dialog covers it. */
  rest(on: boolean) {
    resting = on;
    engine?.pause(on);
  },
};
