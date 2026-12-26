export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));

/** Moves `from` by `step`, with growing resistance over the last `give` beyond either limit. */
export const resist = (from: number, step: number, lo: number, hi: number, give: number) => {
  const over = step > 0 ? from - hi : lo - from;
  return clamp(from + step * (over > 0 ? Math.max(0, 1 - over / give) : 1), lo - give, hi + give);
};

/** Eases in and out with zero velocity at both ends. */
export const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** Progress of a part whose travel occupies `stage` of the overall control. */
export const staged = (value: number, [a, b]: readonly [number, number]) => smooth((value - a) / (b - a));

/**
 * Milliseconds to advance for a frame. A lone hitch is shortened, so no motion is skipped. A device
 * that is always slow gets real time: fewer pictures, but never slow motion.
 */
export const frameTime = (elapsed: number, previous: number) => Math.min(elapsed, Math.max(64, previous));

/**
 * A spring that is always retargetable: setting `target` mid-flight keeps velocity, so there is never
 * a queue. Integrated analytically, so it cannot blow up on a long frame. Critically damped.
 */
export class Spring {
  velocity = 0;
  target: number;

  constructor(
    public value: number,
    /** Seconds to cover about 99% of the distance. */
    public settle = 0.6,
  ) {
    this.target = value;
  }

  step(dt: number) {
    const omega = 6.64 / this.settle;
    const offset = this.value - this.target;
    const c = this.velocity + omega * offset;
    const decay = Math.exp(-omega * dt);
    this.value = this.target + (offset + c * dt) * decay;
    this.velocity = (this.velocity - omega * c * dt) * decay;
  }

  /** Let go of at speed: keeps that speed and loses it steadily, stopping where it stops. */
  coast(settle: number, lo = -Infinity, hi = Infinity) {
    this.settle = settle;
    const omega = 6.64 / settle;
    // At exactly this speed a critically damped spring decays without overshooting.
    this.target = clamp(this.value + this.velocity / omega, lo, hi);
    this.velocity = (this.target - this.value) * omega;
  }

  jump(to = this.target) {
    this.value = this.target = to;
    this.velocity = 0;
  }

  resting(epsilon = 1e-4) {
    if (Math.abs(this.value - this.target) > epsilon || Math.abs(this.velocity) > epsilon * 10) return false;
    this.jump();
    return true;
  }
}
