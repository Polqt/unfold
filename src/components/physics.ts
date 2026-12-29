/** One axis of something that can be thrown: position in px, speed in px/s. */
export interface Axis {
  at: number;
  speed: number;
  target: number;
}

/** How much farther a throw carries, as scrolling does when it slows down. */
export const project = (speed: number, keep = 0.998) => ((speed / 1000) * keep) / (1 - keep);

/** Past an edge, the thing follows less and less. */
export const rubberband = (over: number, room: number) =>
  room ? (over * room * 0.55) / (room + 0.55 * Math.abs(over)) : 0;

/**
 * Moves an axis along its spring by `seconds`. True once it has come to rest. Unlike the springs of
 * the stage this one overshoots a little (damping below 1), as something thrown does. Solved exactly.
 */
export function settle(axis: Axis, seconds: number, damping = 0.8, response = 0.4) {
  const pull = (2 * Math.PI) / response;
  const swing = pull * Math.sqrt(1 - damping * damping);
  const off = axis.at - axis.target;
  const lean = (axis.speed + damping * pull * off) / swing;
  const fade = Math.exp(-damping * pull * seconds);
  const [sin, cos] = [Math.sin(swing * seconds), Math.cos(swing * seconds)];
  axis.at = axis.target + fade * (off * cos + lean * sin);
  axis.speed = fade * (axis.speed * cos - ((damping * pull * axis.speed + pull * pull * off) / swing) * sin);
  const resting = Math.abs(axis.target - axis.at) < 0.3 && Math.abs(axis.speed) < 5;
  if (resting) Object.assign(axis, { at: axis.target, speed: 0 });
  return resting;
}
