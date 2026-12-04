"use client";

import { Speakable } from "@/components/SpeechButton";
import { characterNote } from "@/lib/content";
import type { Locale } from "@/lib/types";

/** "好 = 女 + 子 · why": one line per character that has a reliable note. */
export function CharacterNotes({ hanzi, locale, className = "" }: { hanzi: string; locale: Locale; className?: string }) {
  const rows = [...new Set([...hanzi])].flatMap((char) => {
    const note = characterNote(char);
    return note ? [{ char, note }] : [];
  });
  if (!rows.length) return null;
  return (
    <ul className={`flex flex-col gap-2 text-left ${className}`}>
      {rows.map(({ char, note }) => (
        <li key={char} className="rounded-2xl bg-paper-sunken px-4 py-3 text-base leading-6 text-muted">
          <Speakable text={char} className="font-[family-name:var(--font-hanzi)] text-[22px] text-ink" />
          {note.parts ? (
            <span className="font-[family-name:var(--font-hanzi)] text-ink"> = {note.parts}</span>
          ) : null}
          <span className="block">{note.note[locale]}</span>
        </li>
      ))}
    </ul>
  );
}
