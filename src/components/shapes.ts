/** A clip-path circle whose edge waves in and out: many shallow lobes make a badge, a few make a blob. */
export function polygon(lobes: number, depth: number, turn = 0) {
  const points = Array.from({ length: 144 }, (_, i) => {
    const angle = (i / 144) * Math.PI * 2;
    const r = 50 * (1 - depth + depth * Math.cos(lobes * angle + turn));
    return `${(50 + r * Math.cos(angle)).toFixed(1)}% ${(50 + r * Math.sin(angle)).toFixed(1)}%`;
  });
  return `polygon(${points.join(',')})`;
}
