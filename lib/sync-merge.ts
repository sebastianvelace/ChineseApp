import { PROGRESS_SCHEMA_VERSION, type ProgressState } from "./progress-rules";
import { cardKey, type SavedCard } from "./srs";

/** Latest moment this progress shows any learning activity. */
export function lastActivity(state: ProgressState): string {
  const stamps = [
    ...state.xpEvents.map((event) => event.at),
    ...state.reviews.map((row) => row.at),
    ...state.seen.map((row) => row.at),
    ...Object.values(state.readings),
  ];
  return stamps.reduce((latest, at) => (at > latest ? at : latest), "");
}

function earlier(a: string, b: string): string {
  return a <= b ? a : b;
}

function unionBy<T>(left: readonly T[], right: readonly T[], key: (row: T) => string, pick: (a: T, b: T) => T = (a) => a): T[] {
  const map = new Map<string, T>();
  for (const row of left) map.set(key(row), row);
  for (const row of right) {
    const id = key(row);
    const existing = map.get(id);
    map.set(id, existing ? pick(existing, row) : row);
  }
  return [...map.values()];
}

/** For a card on both devices, keep the one reviewed most recently (then the one with more reviews). */
function newerCard(a: SavedCard, b: SavedCard): SavedCard {
  const left = a.last_review ?? "";
  const right = b.last_review ?? "";
  if (left !== right) return left > right ? a : b;
  return b.reps > a.reps ? b : a;
}

/**
 * Combine progress from this device and the cloud without losing anything:
 * every word, lesson, review, XP event and reading from either side is kept.
 * Settings come from the side that studied most recently.
 */
export function mergeProgress(local: ProgressState, remote: ProgressState): ProgressState {
  const localNewer = lastActivity(local) >= lastActivity(remote);
  const settingsFrom = local.onboarded && !remote.onboarded ? local : remote.onboarded && !local.onboarded ? remote : localNewer ? local : remote;

  const passed: ProgressState["passed"] = { ...remote.passed };
  for (const [id, row] of Object.entries(local.passed)) {
    const other = passed[id];
    passed[id] = other ? { at: earlier(row.at, other.at), ratio: Math.max(row.ratio ?? -1, other.ratio ?? -1) < 0 ? null : Math.max(row.ratio ?? -1, other.ratio ?? -1) } : row;
  }

  const readings: Record<string, string> = { ...remote.readings };
  for (const [id, at] of Object.entries(local.readings)) readings[id] = readings[id] ? earlier(at, readings[id]) : at;

  const streakFrom = (local.streak.lastActive ?? "") >= (remote.streak.lastActive ?? "") ? local.streak : remote.streak;

  return {
    ...settingsFrom,
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    onboarded: local.onboarded || remote.onboarded,
    seen: unionBy(local.seen, remote.seen, (row) => row.id, (a, b) => (a.at <= b.at ? a : b)).sort((a, b) => a.at.localeCompare(b.at)),
    passed,
    xpEvents: unionBy(local.xpEvents, remote.xpEvents, (event) => event.id).sort((a, b) => a.at.localeCompare(b.at)),
    reviews: unionBy(local.reviews, remote.reviews, (row) => row.id).sort((a, b) => a.at.localeCompare(b.at)),
    cards: unionBy(local.cards, remote.cards, cardKey, newerCard),
    readings,
    achievementsSeen: [...new Set([...local.achievementsSeen, ...remote.achievementsSeen])],
    streak: {
      ...streakFrom,
      longest: Math.max(local.streak.longest, remote.streak.longest),
      granted: [...new Set([...local.streak.granted, ...remote.streak.granted])],
      activeDays: [...new Set([...local.streak.activeDays, ...remote.streak.activeDays])].sort(),
    },
    streakBurst: null,
  };
}
