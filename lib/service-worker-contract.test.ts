import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("service worker installation is resilient to a missing optional asset", async () => {
  const source = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.match(source, /const CACHE = "hanlu-v12"/);
  assert.doesNotMatch(source, /cache\.addAll\(/);
  assert.match(source, /cache\.add\(url\)\.catch\(\(\) => undefined\)/);
});

test("service worker activation does not wait on the stroke files", async () => {
  const source = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  const install = source.slice(source.indexOf('addEventListener("install"'), source.indexOf('addEventListener("message"'));
  assert.ok(install.length > 0, "install handler not found");
  assert.doesNotMatch(install, /strokes\/\$\{/, "install must not list every stroke file");
  assert.match(install, /cacheBestEffort\(cache, CORE\)/);
  assert.match(source, /event\.data\.type === "warm-strokes"\) event\.waitUntil\(warmStrokes\(\)\)/);
  const register = await readFile(new URL("../components/RegisterSW.tsx", import.meta.url), "utf8");
  assert.match(register, /postMessage\(\{ type: "warm-strokes" \}\)/);
});
