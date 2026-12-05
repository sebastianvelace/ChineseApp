/** How far down the page the reader is, from 0 (top) to 1 (bottom). */
export function scrollProgress(scrollY: number, scrollHeight: number, viewportHeight: number): number {
  const range = scrollHeight - viewportHeight;
  if (range <= 0) return 0;
  return Math.min(1, Math.max(0, scrollY / range));
}

/** One frame of an exponential glide toward the target; settles exactly once close enough. */
export function glide(current: number, target: number, elapsedMs: number, tauMs = 220): number {
  const next = current + (target - current) * (1 - Math.exp(-elapsedMs / tauMs));
  return Math.abs(target - next) < 0.0005 ? target : next;
}

/** Which way a glider faces: it turns only on a clear change of direction, so small jitters don't flip it. */
export function facing(previous: "left" | "right", current: number, target: number, threshold = 0.004): "left" | "right" {
  if (target - current > threshold) return "right";
  if (current - target > threshold) return "left";
  return previous;
}
