import type { Label } from './stage';

export interface Placed extends Label {
  /** Where the label sits. The leader runs from (x, y) to here. */
  lx: number;
  ly: number;
}

/**
 * Spreads intervals along a line so that none overlap, moving each as little as a two-pass sweep
 * allows. `at` are centres, `sizes` are lengths. Returns new centres in the same order.
 */
export function spreadOut(at: number[], sizes: number[], min: number, max: number): number[] {
  const order = at.map((_, i) => i).sort((a, b) => at[a] - at[b]);
  const out = [...at];
  let edge = min;
  for (const i of order) {
    out[i] = Math.max(at[i], edge + sizes[i] / 2);
    edge = out[i] + sizes[i] / 2;
  }
  edge = max;
  for (const i of order.reverse()) {
    out[i] = Math.min(out[i], edge - sizes[i] / 2);
    edge = out[i] - sizes[i] / 2;
  }
  return out;
}

interface Area {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Height of one line of labels. */
export const LINE = 21;

/** Deals labels, left to right, into as few lines as hold them, always onto the emptiest one. */
function lines<T extends { x: number; w: number }>(row: T[], room: number): T[][] {
  const sorted = [...row].sort((a, b) => a.x - b.x);
  for (let n = 1; ; n++) {
    const out: T[][] = Array.from({ length: n }, () => []);
    const used = out.map(() => 0);
    for (const l of sorted) {
      const i = used.indexOf(Math.min(...used));
      out[i].push(l);
      used[i] += l.w;
    }
    if (Math.max(...used) <= room || n >= row.length) return out;
  }
}

/**
 * Labels above and below the object, on as many shared baselines as their widths need. The higher
 * anchors go above, so leaders do not cross the object.
 */
export function inRows(
  labels: Label[],
  widths: number[],
  area: Area,
  [top, bottom]: [number, number],
): Placed[] {
  const sorted = labels.map((l, i) => ({ ...l, w: widths[i] + 14 })).sort((a, b) => a.y - b.y);
  // Halved by width, not by count, so neither side runs out of room while the other has some.
  const total = sorted.reduce((sum, l) => sum + l.w, 0);
  let before = 0;
  const above = sorted.filter((l) => {
    before += l.w;
    return before - l.w / 2 <= total / 2;
  });
  return [above, sorted.slice(above.length)].flatMap((side, s) => {
    const tiers = lines(side, area.right - area.left);
    // The outermost line, kept on the canvas. Further lines stack towards the object.
    const stack = (tiers.length - 1) * LINE;
    const outer = s ? Math.min(area.bottom, bottom + 30 + stack) : Math.max(area.top, top - 34 - stack);
    return tiers.flatMap((row, t) => {
      const xs = spreadOut(
        row.map((l) => l.x),
        row.map((l) => l.w),
        area.left,
        area.right,
      );
      return row.map(({ w: _, ...l }, i) => ({ ...l, lx: xs[i], ly: outer + (s ? -t : t) * LINE }));
    });
  });
}

/** Labels in one column to the right of a tall object. Drops the last ones if they cannot all fit. */
export function inColumn(labels: Label[], x: number, area: Area): Placed[] {
  const fit = labels.slice(0, Math.max(1, Math.floor((area.bottom - area.top) / LINE)));
  const ys = spreadOut(
    fit.map((l) => l.y),
    fit.map(() => LINE),
    area.top,
    area.bottom,
  );
  return fit.map((l, i) => ({ ...l, lx: x, ly: ys[i] }));
}
