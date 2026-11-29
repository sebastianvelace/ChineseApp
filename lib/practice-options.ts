import { getLearnable } from "./content";
import { enabledCardTypes, type PracticeSettings } from "./practice-settings";
import type { QueueOptions } from "./practice-queue";
import { hasStroke } from "./stroke-pack";
import type { CardType } from "./srs";

/** Words longer than this skip write cards: one card should stay a short task. */
export const MAX_WRITE_CHARS = 2;

export function canWrite(itemId: string, has: (char: string) => boolean = hasStroke): boolean {
  const chars = [...(getLearnable(itemId)?.hanzi ?? "")];
  return chars.length > 0 && chars.length <= MAX_WRITE_CHARS && chars.every(has);
}

export function speechAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

/** Queue options for the saved settings. Listen cards need speech, write cards need stroke data. */
export function queueOptions(settings: PracticeSettings, speech = speechAvailable()): QueueOptions {
  const types = enabledCardTypes(settings).filter((type) => type !== "listen" || speech);
  return {
    types,
    newPerDay: settings.newPerDay,
    sessionSize: settings.sessionSize,
    eligible: (itemId: string, type: CardType) => {
      if (!getLearnable(itemId)) return false;
      if (type === "write") return canWrite(itemId);
      return true;
    },
  };
}
