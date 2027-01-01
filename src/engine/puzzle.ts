export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Half a circle over the golden ratio squared: steps of this never line up into spokes. */
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/**
 * Lays pieces out around `whole`, as near to it as they fit, in an area `aspect` times as wide as it
 * is high. Nothing touches anything, and the same pieces always land in the same places.
 */
export function scatter(whole: Rect, sizes: { w: number; h: number }[], aspect: number, gap: number): Rect[] {
  const placed: Rect[] = [whole];
  const out: Rect[] = [];
  const wide = Math.sqrt(aspect);
  const free = (r: Rect) =>
    placed.every(
      (p) => Math.abs(p.x - r.x) > (p.w + r.w) / 2 + gap || Math.abs(p.y - r.y) > (p.h + r.h) / 2 + gap,
    );
  // The largest first: the small ones fill the gaps that are left.
  const order = sizes.map((_, i) => i).sort((a, b) => sizes[b].w * sizes[b].h - sizes[a].w * sizes[a].h);
  for (const i of order) {
    const at: Rect = { ...sizes[i], x: whole.x, y: whole.y };
    for (let n = 1; !free(at); n++) {
      const r = gap * Math.sqrt(n);
      at.x = whole.x + r * wide * Math.cos(n * GOLDEN);
      at.y = whole.y + (r / wide) * Math.sin(n * GOLDEN);
    }
    placed.push(at);
    out[i] = at;
  }
  return out;
}

/** Whether a piece let go of here, at this speed, was meant for a place `dx`, `dy` pixels away. */
export function lands(dx: number, dy: number, vx: number, vy: number, reach: number) {
  // Where it is now, or where it would glide to.
  return Math.hypot(dx, dy) < reach || Math.hypot(dx - vx * GLIDE, dy - vy * GLIDE) < reach;
}

/** Seconds of its speed that a piece travels on for after it is let go. */
export const GLIDE = 0.1;
