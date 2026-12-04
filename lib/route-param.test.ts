import assert from "node:assert/strict";
import { test } from "node:test";
import { decodeRouteParam } from "./route-param";

test("an encoded hanzi id decodes to the content id", () => {
  assert.equal(decodeRouteParam(encodeURIComponent("w-老师-lao3shi1")), "w-老师-lao3shi1");
});

test("plain and already-decoded ids pass through", () => {
  assert.equal(decodeRouteParam("h25-u01-l1"), "h25-u01-l1");
  assert.equal(decodeRouteParam("w-老师-lao3shi1"), "w-老师-lao3shi1");
});

test("broken encoding keeps the raw value instead of throwing", () => {
  assert.equal(decodeRouteParam("w-%E8-bad"), "w-%E8-bad");
  assert.equal(decodeRouteParam(undefined), "");
});
