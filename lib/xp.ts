import { canonicalContentId } from "./content-ids";
import { localDayFromIso, type XpEvent } from "./progress-rules";

/**
 * Every XP amount in one table. Finishing something always earns XP; doing the
 * same node again on the same day earns half, so replaying is fine but not a farm.
 */
export const XP = {
  lessonBase: 10,
  lessonPerFirstTry: 1,
  lessonMax: 20,
  unitReview: 10,
  unitTest: 15,
  unitTestBonus: 5,
  unitTestBonusAt: 0.9,
  talk: 5,
  practiceCard: 1,
  reading: 5,
  mockExam: 30,
} as const;

export type XpNode = "lesson" | "review" | "talk" | "test" | "reading" | "mock";

/** Full XP for finishing a node, before the same-day replay rule. */
export function baseXp(kind: XpNode, result: { correct?: number; ratio?: number } = {}): number {
  switch (kind) {
    case "lesson":
      return Math.min(XP.lessonMax, XP.lessonBase + XP.lessonPerFirstTry * Math.max(0, result.correct ?? 0));
    case "review":
      return XP.unitReview;
    case "talk":
      return XP.talk;
    case "test":
      return XP.unitTest + ((result.ratio ?? 0) >= XP.unitTestBonusAt ? XP.unitTestBonus : 0);
    case "reading":
      return XP.reading;
    case "mock":
      return XP.mockExam;
  }
}

/** Event ids a node's completions use: `kind:node` the first time, `kind-replay:node:…` after. */
export function isEventFor(event: Pick<XpEvent, "id">, kind: string, nodeId: string): boolean {
  if (event.id === `${kind}:${nodeId}` || event.id.startsWith(`${kind}-replay:${nodeId}:`)) return true;
  const [eventKind, eventNode, replaySuffix] = event.id.split(":", 3);
  return ((eventKind === kind && !replaySuffix) || (eventKind === `${kind}-replay` && !!replaySuffix)) &&
    eventNode !== undefined && canonicalContentId(eventNode) === canonicalContentId(nodeId);
}

/** Did this node already earn XP on that local day? */
export function earnedToday(events: readonly XpEvent[], kind: string, nodeId: string, day: string): boolean {
  return events.some((event) => isEventFor(event, kind, nodeId) && localDayFromIso(event.at) === day);
}

/** XP for finishing a node now: full the first time each day, half (at least 1) on a same-day replay. */
export function completionXp(events: readonly XpEvent[], kind: XpNode, nodeId: string, day: string, result: { correct?: number; ratio?: number } = {}): number {
  const full = baseXp(kind, result);
  return earnedToday(events, kind, nodeId, day) ? Math.max(1, Math.floor(full / 2)) : full;
}

/** The XP event for a completion. The first ever keeps the old id, so saved progress still matches. */
export function completionEvent(events: readonly XpEvent[], kind: XpNode, nodeId: string, now: Date, amount: number): XpEvent {
  const first = !events.some((event) => isEventFor(event, kind, nodeId));
  return { id: first ? `${kind}:${nodeId}` : `${kind}-replay:${nodeId}:${now.toISOString()}`, amount, at: now.toISOString() };
}
