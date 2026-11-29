/**
 * Small spring toolkit for gesture-driven UI, using Apple's designer-facing
 * parameters: damping ratio (1 = no overshoot) and response (seconds).
 */

export type SpringParams = { damping: number; response: number };
export type SpringState = { value: number; velocity: number };

/** Default UI motion: critically damped, no overshoot. */
export const SMOOTH: SpringParams = { damping: 1, response: 0.35 };
/** Drawer or sheet after a flick: a little bounce because the gesture carried momentum. */
export const DRAWER: SpringParams = { damping: 0.8, response: 0.3 };

const SUBSTEP = 1 / 240;

/** Advance a spring by dt seconds toward target. Velocity is in units per second. */
export function stepSpring(state: SpringState, target: number, params: SpringParams, dt: number): SpringState {
  const stiffness = (2 * Math.PI / params.response) ** 2;
  const damping = (4 * Math.PI * params.damping) / params.response;
  let { value, velocity } = state;
  let left = Math.min(dt, 0.064);
  while (left > 0) {
    const h = Math.min(SUBSTEP, left);
    const force = -stiffness * (value - target) - damping * velocity;
    velocity += force * h;
    value += velocity * h;
    left -= h;
  }
  return { value, velocity };
}

export function isSettled(state: SpringState, target: number, epsilon = 0.5): boolean {
  return Math.abs(state.value - target) < epsilon && Math.abs(state.velocity) < epsilon * 10;
}

/** Where a flick would come to rest, using scroll-style exponential deceleration. */
export function project(velocity: number, decelerationRate = 0.998): number {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/** Progressive resistance past a boundary: the further out, the less the element follows. */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  if (dimension <= 0) return 0;
  const sign = Math.sign(overshoot);
  const distance = Math.abs(overshoot);
  return sign * ((distance * dimension * constant) / (dimension + constant * distance));
}

/** Release velocity in px/s from recent pointer samples (newest last), ignoring samples older than 100ms. */
export function releaseVelocity(samples: { y: number; t: number }[]): number {
  const last = samples[samples.length - 1];
  if (!last) return 0;
  const recent = samples.filter((row) => last.t - row.t <= 100);
  const first = recent[0];
  if (!first || last.t === first.t) return 0;
  return ((last.y - first.y) / (last.t - first.t)) * 1000;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/**
 * Animate a value with a spring on requestAnimationFrame. Starts from the given
 * current state so an interrupted motion continues without a jump.
 * Returns a cancel function.
 */
export function runSpring(
  from: SpringState,
  target: number,
  params: SpringParams,
  onFrame: (state: SpringState) => void,
  onRest?: () => void,
): () => void {
  let state = from;
  let last = performance.now();
  let id = requestAnimationFrame(function frame(now) {
    state = stepSpring(state, target, params, (now - last) / 1000);
    last = now;
    if (isSettled(state, target)) {
      onFrame({ value: target, velocity: 0 });
      onRest?.();
      return;
    }
    onFrame(state);
    id = requestAnimationFrame(frame);
  });
  return () => cancelAnimationFrame(id);
}
