import assert from "node:assert/strict";
import test from "node:test";
import { DRAWER, SMOOTH, isSettled, project, releaseVelocity, rubberband, stepSpring } from "./spring";

function settle(params: typeof SMOOTH, from = 100, velocity = 0) {
  let state = { value: from, velocity };
  let peak = Infinity;
  let time = 0;
  while (!isSettled(state, 0) && time < 5) {
    state = stepSpring(state, 0, params, 1 / 60);
    peak = Math.min(peak, state.value);
    time += 1 / 60;
  }
  return { state, peak, time };
}

test("a critically damped spring settles without overshoot", () => {
  const run = settle(SMOOTH);
  assert.ok(run.time < 1.2);
  assert.ok(run.peak > -0.5);
});

test("an underdamped drawer spring overshoots a little", () => {
  const run = settle(DRAWER);
  assert.ok(run.peak < -0.5);
  assert.ok(run.peak > -10);
});

test("velocity hands off into the spring", () => {
  const moving = stepSpring({ value: 0, velocity: 1000 }, 0, SMOOTH, 1 / 60);
  assert.ok(moving.value > 0);
});

test("projection follows the flick direction and grows with speed", () => {
  assert.ok(project(1000) > project(500));
  assert.ok(project(-800) < 0);
  assert.equal(project(0), 0);
});

test("rubberband resists more the further you pull", () => {
  const near = rubberband(-20, 400);
  const far = rubberband(-200, 400);
  assert.ok(near < 0 && far < 0);
  assert.ok(Math.abs(near) < 20);
  assert.ok(Math.abs(far) / 200 < Math.abs(near) / 20);
});

test("release velocity uses only the last 100ms", () => {
  assert.equal(releaseVelocity([{ y: 0, t: 0 }, { y: 0, t: 400 }, { y: 50, t: 450 }]), 1000);
  assert.equal(releaseVelocity([]), 0);
});
