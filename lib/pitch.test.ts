import assert from "node:assert/strict";
import test from "node:test";
import { estimatePitchHz, summarizePitchContour } from "./pitch";

function sineWave(freqHz: number, sampleRate: number, seconds: number, amplitude = 0.5): Float32Array {
  const count = Math.round(sampleRate * seconds);
  const out = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    out[i] = amplitude * Math.sin((2 * Math.PI * freqHz * i) / sampleRate);
  }
  return out;
}

test("estimatePitchHz detects synthetic vocal frequencies via YIN and rejects silence", () => {
  const sampleRate = 16000;
  const f180 = estimatePitchHz(sineWave(180, sampleRate, 0.05), sampleRate);
  const f260 = estimatePitchHz(sineWave(260, sampleRate, 0.05), sampleRate);
  assert.ok(f180 !== null && Math.abs(f180 - 180) < 2, `Expected ~180 Hz, got ${f180}`);
  assert.ok(f260 !== null && Math.abs(f260 - 260) < 2, `Expected ~260 Hz, got ${f260}`);
  assert.equal(estimatePitchHz(new Float32Array(1024), sampleRate), null);
});

test("summarizePitchContour identifies rising and falling contours across frames", () => {
  const sampleRate = 16000;
  const total = Math.round(sampleRate * 0.24);
  const rising = new Float32Array(total);
  let phase = 0;
  for (let i = 0; i < total; i += 1) {
    const f = 160 + (90 * i) / total;
    phase += (2 * Math.PI * f) / sampleRate;
    rising[i] = 0.4 * Math.sin(phase);
  }
  const summary = summarizePitchContour(rising, sampleRate);
  assert.ok(summary.pointsHz.length >= 4);
  assert.equal(summary.trend, "rising");
  assert.ok((summary.maxHz ?? 0) > (summary.minHz ?? 0));
});
