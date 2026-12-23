/** Angles in radians, measured around the shaft. Brushes sit at +90 (positive) and -90 degrees. */
const THIRD = (2 * Math.PI) / 3;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Angular half-width of a brush and of the gap between commutator segments. */
export const BRUSH = 0.27;
export const GAP = 0.06;

export const toothAngle = (theta: number, k: number) => theta + k * THIRD;

/**
 * Current in each of three delta-connected windings, relative to the full supply current through one
 * coil. Winding k joins segments k and k+1, whose shared gap lines up with tooth k. A brush that
 * bridges that gap shorts the winding, which is the moment its current reverses.
 */
export function coilCurrents(theta: number): [number, number, number] {
  const potential = [0, 1, 2].map((k) => {
    const centre = toothAngle(theta, k) - THIRD / 2;
    const touches = (brush: number) => Math.abs(wrap(centre - brush)) < THIRD / 2 - GAP / 2 + BRUSH;
    // A segment under neither brush floats midway, putting its two windings in series.
    return touches(Math.PI / 2) ? 1 : touches(-Math.PI / 2) ? 0 : 0.5;
  });
  return [0, 1, 2].map((k) => potential[k] - potential[(k + 1) % 3]) as [number, number, number];
}

/** Turning effort of one tooth; positive turns the rotor forwards. */
export const toothTorque = (current: number, angle: number) => -current * Math.cos(angle);

export const torque = (theta: number) =>
  coilCurrents(theta).reduce((sum, i, k) => sum + toothTorque(i, toothAngle(theta, k)), 0);
