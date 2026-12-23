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

/** Labels on two shared baselines. The higher anchors go above, so leaders do not cross the object. */
export function inRows(
  labels: Label[],
  widths: number[],
  area: Area,
  [top, bottom]: [number, number],
): Placed[] {
  const sorted = labels.map((l, i) => ({ ...l, w: widths[i] + 14 })).sort((a, b) => a.y - b.y);
  const half = Math.ceil(sorted.length / 2);
  const rows = [sorted.slice(0, half), sorted.slice(half)];
  const lines = [Math.max(area.top, top - 34), Math.min(area.bottom, bottom + 30)];
  return rows.flatMap((row, r) => {
    const xs = spreadOut(
      row.map((l) => l.x),
      row.map((l) => l.w),
      area.left,
      area.right,
    );
    return row.map(({ w: _, ...l }, i) => ({ ...l, lx: xs[i], ly: lines[r] }));
  });
}

/** Labels in one column to the right of a tall object. Drops the last ones if they cannot all fit. */
export function inColumn(labels: Label[], line: number, x: number, area: Area): Placed[] {
  const fit = labels.slice(0, Math.max(1, Math.floor((area.bottom - area.top) / line)));
  const ys = spreadOut(
    fit.map((l) => l.y),
    fit.map(() => line),
    area.top,
    area.bottom,
  );
  return fit.map((l, i) => ({ ...l, lx: x, ly: ys[i] }));
}
