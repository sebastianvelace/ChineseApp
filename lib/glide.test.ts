import assert from "node:assert/strict";
import test from "node:test";
import { facing, glide, scrollProgress } from "./glide";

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
