import type { Engine } from './engine';
import type { WorldPage } from './builds';

// Pages talk to the 3D world through this. Calls made before the world has loaded are kept.
let engine: Engine | null = null;
let page: WorldPage = 'home';
let focus: number | null = null;
let timer = 0;

export const world = {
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
  },
  /** Point the world at one item. With `strike`, lightning hits it once the figure has landed. */
  focus(index: number | null, strike = false) {
    window.clearTimeout(timer);
    focus = index;
    engine?.setFocus(index);
    if (strike && index !== null) timer = window.setTimeout(() => engine?.strike(index), 1000);
  },
  strike(index?: number) {
    engine?.strike(index);
  },
  strikeAt(x: number, y: number) {
    engine?.strikeAt(x, y);
  },
  calm(on: boolean) {
    engine?.setCalm(on);
  },
};
