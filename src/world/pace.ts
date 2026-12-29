/** Milliseconds ignored after a start, while pictures and shaders are still arriving. */
const WARM_UP = 1000;
/** Milliseconds measured before each decision. */
const WINDOW = 900;
/** Milliseconds per frame that still look smooth. */
const SMOOTH = 19.5;
/** Milliseconds per frame that look broken. */
const TOO_SLOW = 40;
/** Pixels per CSS pixel below which the picture turns soft. */
const SOFT = 0.8;

/** Finds the highest resolution a machine can draw smoothly. */
export class Pace {
  /** Share of the full resolution to draw at. */
  scale = 1;
  /** True while the machine keeps up, so there is time for other work. Also true when nothing more can be done about it. */
  easy = false;
  private gaps: number[] = [];
  private total = -WARM_UP;
  private slow = 0;
  private before: { mean: number; scale: number } | null = null;
  private settled = false;

  restart() {
    this.gaps = [];
    this.total = -WARM_UP;
  }

  /**
   * Takes the milliseconds since the last frame, and the pixels per CSS pixel at full resolution.
   * Answers `resize` when `scale` has changed, and `stop` when no resolution is low enough.
   */
  frame(gap: number, full: number): 'keep' | 'resize' | 'stop' {
    if (this.settled) return 'keep';
    this.total += gap;
    if (this.total <= 0) return 'keep';
    this.gaps.push(gap);
    if (this.total < WINDOW || this.gaps.length < 12) return 'keep';

    // The mean without the odd hiccup.
    const cut = Math.floor(this.gaps.length / 8);
    const core = this.gaps.sort((a, b) => a - b).slice(cut, -cut);
    const mean = core.reduce((sum, g) => sum + g, 0) / core.length;
    this.gaps = [];
    this.total = 0;

    this.easy = mean < SMOOTH;
    if (this.easy) {
      this.before = null;
      this.slow = 0;
      return 'keep';
    }
    // One slow second can be a coincidence.
    if (++this.slow < 2) return 'keep';

    const { before, scale } = this;
    const useless = before !== null && mean > before.mean * 0.9;
    const next = Math.max(SOFT / full, scale * Math.min(0.9, Math.sqrt(18 / mean)));
    if (!useless && next < scale * 0.97) {
      this.before = { mean, scale };
      this.scale = next;
      return 'resize';
    }
    this.settled = this.easy = true;
    if (mean > TOO_SLOW) return 'stop';
    if (!useless) return 'keep';
    // Fewer pixels changed nothing, so something else sets the pace.
    this.scale = before.scale;
    return 'resize';
  }
}
