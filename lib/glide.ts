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

export type DragonFlight = {
  position: number;
  tail: number;
  direction: "left" | "right";
  turn: number;
  phase: number;
  effort: number;
  moving: boolean;
};

export function restingDragon(position: number): DragonFlight {
  return { position, tail: position, direction: "right", turn: 0, phase: 0, effort: 0, moving: false };
}

/** The head leads the glide, the tail catches up later, and a turn takes its own time. */
export function flyDragon(flight: DragonFlight, target: number, elapsed: number): DragonFlight {
  const direction = facing(flight.direction, flight.position, target);
  const turnGoal = direction === "right" ? 0 : 1;
  const position = glide(flight.position, target, elapsed, 160);
  const tail = glide(flight.tail, position, elapsed, 195);
  const turn = glide(flight.turn, turnGoal, elapsed, 96);
  const effort = Math.min(1, Math.abs(position - tail) * 11 + Math.abs(target - position) * 4 + Math.abs(turnGoal - turn) * 0.4);
  const moving = position !== target || tail !== position || turn !== turnGoal;
  const phase = (flight.phase + elapsed * (0.008 + effort * 0.006)) % (Math.PI * 2);
  return { position, tail, direction, turn, phase, effort, moving };
}

/** Position of one vertical slice of the original drawing, from tail (0) to head (1). */
export function dragonSpine(flight: DragonFlight, along: number, width: number, artHeight: number) {
  const turnAngle = flight.turn * Math.PI;
  const bank = Math.sin(turnAngle) * Math.sin(along * Math.PI);
  const tailWeight = (1 - along) ** 1.25;
  const ripple = Math.sin(flight.phase - (1 - along) * 5.5) * tailWeight * 0.115;
  const rise = Math.sin(flight.phase) * 0.022;
  return {
    x: width * (0.5 + (along - 0.5) * Math.cos(turnAngle) + bank * 0.22),
    y: artHeight * ((ripple + rise) * flight.effort - bank * 0.043),
  };
}
