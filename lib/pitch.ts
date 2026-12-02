export type PitchContourSummary = {
  pointsHz: number[];
  minHz: number | null;
  maxHz: number | null;
  meanHz: number | null;
  trend: "rising" | "falling" | "level" | "mixed" | "none";
};

const MIN_SPEECH_HZ = 70;
const MAX_SPEECH_HZ = 500;
const SILENCE_RMS = 0.01;

/**
 * YIN fundamental frequency estimator over a single mono PCM window.
 * Returns frequency in Hz or null when the window is unvoiced or silent.
 */
export function estimatePitchHz(samples: Float32Array, sampleRate: number, threshold = 0.15): number | null {
  if (sampleRate <= 0 || samples.length < 32) return null;

  let energy = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const v = samples[i] ?? 0;
    energy += v * v;
  }
  const rms = Math.sqrt(energy / samples.length);
  if (rms < SILENCE_RMS) return null;

  const minTau = Math.max(2, Math.floor(sampleRate / MAX_SPEECH_HZ));
  const maxTau = Math.min(Math.floor(samples.length / 2), Math.ceil(sampleRate / MIN_SPEECH_HZ));
  if (maxTau <= minTau) return null;

  const windowSize = samples.length - maxTau;
  if (windowSize < 16) return null;

  const cmndf = new Float32Array(maxTau + 1);
  cmndf[0] = 1;
  let runningSum = 0;

  for (let tau = 1; tau <= maxTau; tau += 1) {
    let diffSum = 0;
    for (let j = 0; j < windowSize; j += 1) {
      const d = (samples[j] ?? 0) - (samples[j + tau] ?? 0);
      diffSum += d * d;
    }
    runningSum += diffSum;
    cmndf[tau] = runningSum > 0 ? (diffSum * tau) / runningSum : 1;
  }

  let pickedTau = -1;
  for (let tau = minTau; tau <= maxTau; tau += 1) {
    if ((cmndf[tau] ?? 1) < threshold) {
      while (tau + 1 <= maxTau && (cmndf[tau + 1] ?? 1) < (cmndf[tau] ?? 1)) {
        tau += 1;
      }
      pickedTau = tau;
      break;
    }
  }

  if (pickedTau < 0) return null;

  // Parabolic interpolation around the chosen minimum for sub-sample accuracy.
  const prev = cmndf[Math.max(minTau, pickedTau - 1)] ?? 1;
  const curr = cmndf[pickedTau] ?? 1;
  const next = cmndf[Math.min(maxTau, pickedTau + 1)] ?? 1;
  const denom = 2 * (prev - 2 * curr + next);
  const refinedTau = denom !== 0 ? pickedTau + (prev - next) / denom : pickedTau;
  const hz = sampleRate / refinedTau;
  if (!Number.isFinite(hz) || hz < MIN_SPEECH_HZ || hz > MAX_SPEECH_HZ) return null;
  return Math.round(hz * 10) / 10;
}

/** Extract a lightweight voiced F0 contour (~40 ms frames) for optional tone visual feedback. */
export function summarizePitchContour(samples: Float32Array, sampleRate: number): PitchContourSummary {
  const frameSize = Math.max(256, Math.round(sampleRate * 0.04));
  const hop = Math.max(128, Math.round(frameSize / 2));
  const pointsHz: number[] = [];

  for (let start = 0; start + frameSize <= samples.length; start += hop) {
    const hz = estimatePitchHz(samples.subarray(start, start + frameSize), sampleRate);
    if (hz !== null) pointsHz.push(hz);
  }

  if (pointsHz.length === 0) {
    return { pointsHz: [], minHz: null, maxHz: null, meanHz: null, trend: "none" };
  }

  const minHz = Math.min(...pointsHz);
  const maxHz = Math.max(...pointsHz);
  const meanHz = Math.round((pointsHz.reduce((acc, v) => acc + v, 0) / pointsHz.length) * 10) / 10;
  let trend: PitchContourSummary["trend"] = "level";

  if (pointsHz.length >= 2) {
    const first = pointsHz[0]!;
    const last = pointsHz[pointsHz.length - 1]!;
    const delta = last - first;
    const pct = delta / Math.max(first, 1);
    if (pct >= 0.08) trend = "rising";
    else if (pct <= -0.08) trend = "falling";
    else if ((maxHz - minHz) / Math.max(meanHz, 1) >= 0.15) trend = "mixed";
  }

  return { pointsHz, minHz, maxHz, meanHz, trend };
}
