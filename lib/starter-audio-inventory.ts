import { assembleLesson, assembleReview, lessonTargets } from "./assemble";
import { characterCue, exampleSentence, getDialogue, getLearnable, getSentence, getUnit } from "./content";
import { buildUnitExam, isListening } from "./exam";
import { readingsForUnit, sentenceText } from "./readings";

/** Content used by the production player and reader; call after loading course text. */
export function starterAudioTexts(): string[] {
  const unit = getUnit("h25-u01");
  if (!unit) throw new Error("Expected the first HSK unit");
  const texts = new Set<string>();

  function add(text?: string) {
    if (text) texts.add(text);
  }

  function addSentence(row?: { hanzi: string; tokens?: readonly { text: string; pinyin?: string }[] }) {
    if (!row) return;
    add(row.hanzi);
    for (const token of row.tokens ?? []) if (token.pinyin) add(token.text);
  }

  const review = assembleReview(unit, unit.review);
  const lessons = unit.lessons.flatMap((lesson) => assembleLesson(lesson.id));
  for (const item of [...lessons, ...review]) {
    if ("itemId" in item && item.itemId) add(getLearnable(item.itemId)?.hanzi);
    if ("sentenceId" in item) addSentence(getSentence(item.sentenceId));
    if (item.type === "teach" && item.exampleId) addSentence(getSentence(item.exampleId));
    if (item.type === "stroke") add(characterCue(item.char, item.itemId)?.context ?? item.char);
  }
  for (const lesson of unit.lessons) {
    lesson.sentenceIds.forEach((id) => addSentence(getSentence(id)));
    for (const id of lessonTargets(lesson)) {
      const word = getLearnable(id);
      if (!word) continue;
      add(word.hanzi);
      addSentence(exampleSentence(word));
    }
  }
  for (const line of getDialogue(unit.review.dialogueId)?.lines ?? []) addSentence(line);
  unit.review.sentenceIds.forEach((id) => addSentence(getSentence(id)));
  for (const reading of readingsForUnit(unit.id)) {
    for (const sentence of reading.sentences) {
      addSentence(sentence);
      add(sentenceText(sentence));
    }
  }
  for (const section of buildUnitExam(unit).sections) {
    if (isListening(section.type)) for (const item of section.items) add(item.transcript?.hanzi);
  }
  return [...texts];
}
