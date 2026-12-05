import assert from "node:assert/strict";
import test from "node:test";
import { dragonSpine, facing, flyDragon, glide, restingDragon, scrollProgress } from "./glide";

test("scroll progress runs from 0 to 1 and is 0 on a page that does not scroll", () => {
  assert.equal(scrollProgress(0, 3000, 1000), 0);
  assert.equal(scrollProgress(1000, 3000, 1000), 0.5);
  assert.equal(scrollProgress(2500, 3000, 1000), 1);
  assert.equal(scrollProgress(100, 800, 1000), 0);
});

test("glide moves part of the way each frame and settles on the target", () => {
  const step = glide(0, 1, 16);
  assert.ok(step > 0 && step < 0.2);
  let value = 0;
  for (let frame = 0; frame < 200; frame += 1) value = glide(value, 1, 16);
  assert.equal(value, 1);
});

test("the glider turns only on a clear change of direction", () => {
  assert.equal(facing("right", 0.5, 0.2), "left");
  assert.equal(facing("left", 0.2, 0.5), "right");
  assert.equal(facing("left", 0.5, 0.501), "left");
});

test("the dragon's tail trails the flight and settles after the head", () => {
  const first = flyDragon(restingDragon(0), 0.8, 16);
  assert.ok(first.position > first.tail && first.tail > 0);
  assert.ok(first.effort > 0);
  assert.notEqual(dragonSpine(first, 0, 180, 54).y, dragonSpine(first, 1, 180, 54).y);

  let pose = first;
  for (let frame = 0; frame < 100 && pose.position !== 0.8; frame += 1) pose = flyDragon(pose, 0.8, 16);
  assert.equal(pose.position, 0.8);
  assert.ok(pose.moving && pose.tail < pose.position);
  for (let frame = 0; frame < 200; frame += 1) pose = flyDragon(pose, 0.8, 16);
  assert.equal(pose.tail, pose.position);
  assert.equal(pose.moving, false);
  assert.ok(Math.abs(dragonSpine(pose, 0.4, 180, 54).y) < 0.001);
});

test("the dragon banks through a curved turn before facing the other way", () => {
  let pose = flyDragon(restingDragon(0.8), 0.2, 16);
  assert.equal(pose.direction, "left");
  assert.ok(pose.turn > 0 && pose.turn < 0.25);
  const curl = { ...pose, turn: 0.5 };
  const tail = dragonSpine(curl, 0, 180, 54);
  const middle = dragonSpine(curl, 0.5, 180, 54);
  assert.ok(middle.x > tail.x + 25);

  for (let frame = 0; frame < 200; frame += 1) pose = flyDragon(pose, 0.2, 16);
  assert.equal(pose.turn, 1);
  assert.equal(pose.moving, false);
  assert.ok(Math.abs(dragonSpine(pose, 1, 180, 54).x) < 0.001);
  assert.ok(Math.abs(dragonSpine(pose, 0, 180, 54).x - 180) < 0.001);
});
