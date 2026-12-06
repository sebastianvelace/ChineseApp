import { getLearnable } from "./content";
import { hasBundledMandarin, mandarinClip } from "./mandarin-clips";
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

function systemSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

export function speechAvailable(): boolean {
  return hasBundledMandarin || systemSpeechSupported();
}

/** Queue options for the saved settings. Listen cards need speech, write cards need stroke data. */
export function queueOptions(settings: PracticeSettings, speech = systemSpeechSupported()): QueueOptions {
  const types = enabledCardTypes(settings).filter((type) => type !== "listen" || speech || hasBundledMandarin);
  return {
    types,
    newPerDay: settings.newPerDay,
    sessionSize: settings.sessionSize,
    eligible: (itemId: string, type: CardType) => {
      const item = getLearnable(itemId);
      if (!item) return false;
      if (type === "write") return canWrite(itemId);
      if (type === "listen") return speech || !!mandarinClip(item.hanzi, item.pinyin);
      return true;
    },
  };
}
