import { allRadicals, characterCue, characterNote, courseUnits, contentTokens, findLesson, firstTone, getDialogue, getLearnable, getSentence, isName, learnableByHanzi, radicalFor, radicalIsMeaningful } from "./content";
import { getGrammarPoint } from "./grammar";
import { canonicalContentId } from "./content-ids";
import { firstNumberedTone, markPinyin, toneless, withFirstTone } from "./pinyin";
import { hasStroke, pickStroke } from "./stroke-pack";
import { shuffle } from "./shuffle";
import type { ExerciseItem, Lesson, Review, Unit } from "./types";

function introducedIds(lessonId: string): string[] {
  const unit = findLesson(lessonId)?.unit;
  const units = unit ? courseUnits(unit.id) : [];
  if (!unit) return [];
  const ids: string[] = [];
  for (const item of units) {
    for (const lesson of item.lessons) {
      ids.push(...lesson.targetWordIds, ...lesson.supportTargetIds);
      if (lesson.id === lessonId) return [...new Set(ids)];
    }
  }
  return [...new Set(ids)];
}

function padIds(correct: string, pool: string[], seed: string): string[] {
  const options = [correct];
  for (const id of pool) {
    if (!options.includes(id)) options.push(id);
    if (options.length === 4) break;
  }
  return shuffle(options, seed);
}

function meaningItem(itemId: string, pool: string[], seed: string): ExerciseItem {
  return { type: "meaning", itemId, options: padIds(itemId, pool, seed) };
}

export function pinyinChoices(itemId: string, lessonTargets: string[], pool: string[], seed: string): string[] {
  const item = getLearnable(itemId);
  const correct = item?.pinyin ?? itemId;
  const options = [correct];
  const numbered = item?.pinyinNumbered ?? "";
  const trueTone = firstNumberedTone(numbered);
  if (numbered && trueTone) {
    for (const tone of [1, 2, 3, 4, 5]) {
      if (tone === trueTone) continue;
      const marked = markPinyin(withFirstTone(numbered, tone));
      if (marked && marked !== item?.pinyinSpoken && !options.includes(marked)) options.push(marked);
      if (options.length === 4) break;
    }
  }
  const rest = [...lessonTargets.filter((id) => id !== itemId), ...pool.filter((id) => id !== itemId && !lessonTargets.includes(id))];
  for (const id of rest) {
    if (options.length >= 4) break;
    const py = getLearnable(id)?.pinyin ?? "";
    if (py && py !== item?.pinyinSpoken && !options.includes(py)) options.push(py);
  }
  return shuffle(options.slice(0, 4), seed);
}

function pinyinItem(itemId: string, lessonTargets: string[], pool: string[], seed: string): ExerciseItem {
  return { type: "pinyin", itemId, options: pinyinChoices(itemId, lessonTargets, pool, seed) };
}

/** Every word in the sentence is in `known` (names and punctuation don't count). */
function usesOnly(sentenceId: string, known: ReadonlySet<string>): boolean {
  const sentence = getSentence(sentenceId);
  return !!sentence && contentTokens(sentence).every((token) => {
    const id = token.wordId ?? token.supportId;
    return !id || known.has(id) || isName(token.text);
  });
}

/** The word's own example if the learner can read it here, else a lesson sentence with the word. */
function exampleIdFor(itemId: string, sentenceIds: string[], known: ReadonlySet<string> = new Set()): string | undefined {
  const item = getLearnable(itemId);
  if (!item) return undefined;
  if (item.teachSentenceId && getSentence(item.teachSentenceId) && usesOnly(item.teachSentenceId, known)) return item.teachSentenceId;
  for (const id of sentenceIds) {
    const sentence = getSentence(id);
    if (sentence && contentTokens(sentence).some((token) => token.wordId === itemId || token.supportId === itemId)) return id;
  }
  return undefined;
}

function setBuildSentence(sentenceIds: string[]) {
  for (const id of sentenceIds) {
    const sentence = getSentence(id);
    if (sentence && (sentence.hanzi.includes("十一") || sentence.hanzi.includes("三十五"))) return sentence;
  }
  return getSentence(sentenceIds[0] ?? "");
}

export const BUILD_MIN_TILES = 4;
export const BUILD_MAX_TILES = 6;

/** How easily a known word is mistaken for one in the sentence: shared character, then same syllables. */
function confusability(text: string, sentenceTexts: readonly string[]): number {
  const chars = new Set(sentenceTexts.join(""));
  if ([...text].some((char) => chars.has(char))) return 2;
  const syllables = new Set(sentenceTexts.map((part) => toneless(pinyinOf(part))));
  return syllables.has(toneless(pinyinOf(text))) ? 1 : 0;
}

function pinyinOf(hanzi: string): string {
  return learnableByHanzi(hanzi)?.pinyinNumbered ?? "";
}

/**
 * Two or three distractor tiles, only from words the learner already knows, so the order is
 * not obvious. Look-alikes come first. A tile that appears in an accepted answer is never a
 * distractor: the learner could use it and still be right. Early lessons may get fewer tiles.
 */
export function buildDistractors(sentenceTexts: string[], pool: string[], seed: string, accepted: readonly string[] = []): string[] {
  const count = sentenceTexts.length < BUILD_MIN_TILES ? 3 : 2;
  const taken = new Set(sentenceTexts);
  const valid = (text: string) => !!text && !taken.has(text) && !accepted.some((answer) => answer.includes(text));
  const known = shuffle([...new Set(pool.map((id) => getLearnable(id)?.hanzi ?? ""))].filter(valid), `${seed}:extra`);
  return known
    .map((text, order) => ({ text, order, score: confusability(text, sentenceTexts) }))
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, count)
    .map((row) => row.text);
}

const PUNCTUATION = /[\p{P}\s]/gu;

function countTexts(texts: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const text of texts) counts.set(text, (counts.get(text) ?? 0) + 1);
  return counts;
}

/** Cut an answer into tiles, longest known tile first, one character at a time when nothing matches. */
export function segmentIntoTiles(answer: string, tiles: readonly string[]): string[] {
  const chars = [...answer.replace(PUNCTUATION, "")];
  const dictionary = [...new Set(tiles)].sort((a, b) => [...b].length - [...a].length);
  const out: string[] = [];
  for (let at = 0; at < chars.length; ) {
    const hit = dictionary.find((tile) => tile && chars.slice(at, at + [...tile].length).join("") === tile);
    const size = hit ? [...hit].length : 1;
    out.push(hit ?? chars[at]!);
    at += size;
  }
  return out;
}

/**
 * Tiles an accepted answer needs on top of the main answer's (the 你 in 您好 / 你好, or the extra
 * 是 and 不 of 是不是). They sit in the bank beside the distractors, so every accepted answer can be built.
 */
export function alternativeTiles(mainTexts: readonly string[], accepted: readonly string[], known: readonly string[]): string[] {
  const have = countTexts(mainTexts);
  const need = new Map<string, number>();
  for (const answer of accepted) {
    for (const [text, count] of countTexts(segmentIntoTiles(answer, [...mainTexts, ...known]))) {
      need.set(text, Math.max(need.get(text) ?? 0, count));
    }
  }
  return [...need].flatMap(([text, count]) => Array<string>(Math.max(0, count - (have.get(text) ?? 0))).fill(text));
}

/** The extra tiles that are only there to mislead: everything in `extras` except what an accepted answer needs. */
export function distractorTiles(extras: readonly string[], mainTexts: readonly string[], accepted: readonly string[]): string[] {
  const alternatives = alternativeTiles(mainTexts, accepted, extras);
  const left = [...extras];
  for (const text of alternatives) {
    const at = left.indexOf(text);
    if (at >= 0) left.splice(at, 1);
  }
  return left;
}

function buildItem(sentenceId: string, seed: string, pool: string[] = []): ExerciseItem | null {
  const sentence = getSentence(sentenceId);
  if (!sentence) return null;
  const texts = contentTokens(sentence).map((token) => token.text);
  if (texts.length === 0) return null;
  const accepted = sentence.acceptedAnswers ?? [];
  const alternatives = alternativeTiles(texts, accepted, pool.map((id) => getLearnable(id)?.hanzi ?? ""));
  const extras = [...alternatives, ...buildDistractors(texts, pool, seed, accepted).filter((text) => !alternatives.includes(text))];
  const indexes = [...texts, ...extras].map((_, i) => i);
  return { type: "build", sentenceId, order: shuffle(indexes, seed), extras };
}

/** Prefer a 4–6 tile sentence with a new word, then any 4–6 tile sentence, then the longest one. */
export function pickBuildSentence(sentenceIds: string[], targets: string[], seen: ReadonlySet<string>) {
  const rows = sentenceIds.flatMap((id) => {
    const sentence = getSentence(id);
    return sentence ? [{ sentence, tiles: contentTokens(sentence).length }] : [];
  });
  const fits = rows.filter((row) => row.tiles >= BUILD_MIN_TILES && row.tiles <= BUILD_MAX_TILES);
  const unseen = targets.filter((id) => !seen.has(id));
  const withNew = fits.find((row) => contentTokens(row.sentence).some((token) => unseen.includes(token.wordId ?? token.supportId ?? "")));
  if (withNew) return withNew.sentence;
  if (fits[0]) return fits[0].sentence;
  return [...rows].sort((a, b) => b.tiles - a.tiles)[0]?.sentence;
}

function blankItem(sentenceId: string, sentenceIds: string[], targetWordIds: string[], seed: string): ExerciseItem | null {
  const sentence = getSentence(sentenceId);
  if (!sentence) return null;
  const tokens = contentTokens(sentence);
  const blankAt = tokens.findIndex((token) => (token.wordId ? targetWordIds.includes(token.wordId) : false));
  if (blankAt < 0) return null;
  const correct = tokens[blankAt]?.text;
  if (!correct) return null;
  const options = [correct];
  for (const id of sentenceIds) {
    for (const token of contentTokens(getSentence(id) ?? sentence)) {
      if (!options.includes(token.text)) options.push(token.text);
      if (options.length === 4) break;
    }
    if (options.length === 4) break;
  }
  for (const id of targetWordIds) {
    const hanzi = getLearnable(id)?.hanzi;
    if (hanzi && !options.includes(hanzi)) options.push(hanzi);
    if (options.length === 4) break;
  }
  return { type: "blank", sentenceId, blankAt, options: shuffle(options.slice(0, 4), seed) };
}

function nextSentence(sentenceIds: string[], currentId: string) {
  const index = Math.max(0, sentenceIds.indexOf(currentId));
  return getSentence(sentenceIds[(index + 1) % sentenceIds.length] ?? currentId);
}

export function assembleLesson(lessonId: string, seenWordIds: readonly string[] = [], contentVersion = "1.0.0"): ExerciseItem[] {
  void contentVersion;
  const hit = findLesson(lessonId);
  const lesson = hit?.lesson;
  const unit = hit?.unit;
  if (!lesson) return [];
  const seen = new Set(seenWordIds.map(canonicalContentId));
  const targets = [...lesson.targetWordIds, ...lesson.supportTargetIds];
  const items: ExerciseItem[] = [];
  const pool = introducedIds(lesson.id);

  if (lesson.presentation === "set") {
    const exampleIds: Record<string, string> = {};
    for (const id of targets) {
      const exampleId = exampleIdFor(id, lesson.sentenceIds, new Set(pool));
      if (exampleId) exampleIds[id] = exampleId;
    }
    items.push({ type: "teach-set", itemIds: targets, showGrammar: true, exampleIds });
    for (const id of targets) items.push(meaningItem(id, pool, `${lesson.id}:meaning:${id}`));
    const pinyinAt = new Set([0, 2, 4, targets.length - 1]);
    targets.forEach((id, index) => {
      if (pinyinAt.has(index)) items.push(pinyinItem(id, targets, pool, `${lesson.id}:pinyin:${id}`));
    });
    const buildSentence = setBuildSentence(lesson.sentenceIds);
    if (buildSentence) {
      const built = buildItem(buildSentence.id, `${lesson.id}:build:${buildSentence.id}`, pool);
      if (built) items.push(built);
    }
    items.push(...toneItems(targets, true));
    return items;
  }

  let grammarShown = false;
  for (const id of targets) {
    if (!seen.has(id)) {
      items.push({ type: "teach", itemId: id, showGrammar: !grammarShown, exampleId: exampleIdFor(id, lesson.sentenceIds, new Set(pool)) });
      grammarShown = true;
    }
  }
  for (const id of targets) items.push(meaningItem(id, pool, `${lesson.id}:meaning:${id}`));
  for (const id of targets) {
    if (!seen.has(id)) items.push(pinyinItem(id, targets, pool, `${lesson.id}:pinyin:${id}`));
  }

  items.push(...toneItems(targets, false));
  const buildSentence = pickBuildSentence(lesson.sentenceIds, targets, seen);
  const blankSentence = buildSentence ? nextSentence(lesson.sentenceIds, buildSentence.id) : undefined;
  if (buildSentence) {
    const built = buildItem(buildSentence.id, `${lesson.id}:build:${buildSentence.id}`, pool);
    if (built) items.push(built);
  }
  if (blankSentence) {
    const blank = blankItem(blankSentence.id, lesson.sentenceIds, lesson.targetWordIds, `${lesson.id}:blank:${blankSentence.id}`);
    if (blank) items.push(blank);
  }
  for (const id of [lesson.grammarPointId, ...(lesson.extraGrammarPointIds ?? [])]) if (id) items.push(...assembleGrammarPoint(id));
  items.push(...radicalItems(lesson.id, targets));
  if (lesson.writing) {
    if (unit?.levelId === "hsk2-2025" || unit?.levelId === "hsk3-2025") {
      items.push(...contextWritingItems(lesson, pool));
    } else {
      for (const char of lesson.writing) {
        if (!hasStroke(char)) continue;
        const itemId = pool.find((id) => getLearnable(id)?.hanzi.includes(char));
        items.push(itemId ? { type: "stroke", char, itemId } : { type: "stroke", char });
      }
    }
  } else {
    const stroke = strokeTarget(targets);
    if (stroke) items.push({ type: "stroke", char: stroke.char, itemId: stroke.itemId });
  }
  const describe = unit ? describeImageItem(unit, lesson) : null;
  if (describe) items.push(describe);
  return items;
}

export function assembleGrammarPoint(id: string): ExerciseItem[] {
  return (getGrammarPoint(id)?.exercises ?? []).flatMap((exercise): ExerciseItem[] => {
    if (exercise.type === "order") {
      const item = buildItem(exercise.sentenceId, `${id}:order`);
      return item ? [item] : [];
    }
    if (exercise.type === "choose") {
      const sentence = getSentence(exercise.sentenceId);
      if (!sentence) return [];
      const tokens = contentTokens(sentence);
      const punctuation = sentence.hanzi.match(/\p{P}+$/u)?.[0] ?? "";
      const alternatives = exercise.wrongOrders.map((order) => order.map((index) => tokens[index]?.text ?? "").join("") + punctuation);
      return [{ type: "choose-sentence", sentenceId: sentence.id, options: shuffle([sentence.hanzi, ...alternatives], `${id}:${sentence.id}:choose`) }];
    }
    return [{ type: "blank", sentenceId: exercise.sentenceId, blankAt: exercise.blankAt,
      options: shuffle(exercise.options, `${id}:${exercise.sentenceId}`) }];
  });
}

function toneItems(targets: string[], setLesson: boolean): ExerciseItem[] {
  const picked: { id: string; tone: number }[] = [];
  for (const id of targets) {
    const item = getLearnable(id);
    const tone = firstTone(id);
    // An isolated syllable has one audible tone. In a word such as 你好,
    // the first tone heard can differ from its dictionary tone.
    if (!item || [...item.hanzi].length !== 1 || !tone) continue;
    const special = setLesson ? ["一", "四", "十"].includes(item.hanzi) : ["一", "不", "四"].includes(item.hanzi) || tone === 2 || tone === 3;
    if (special) picked.push({ id, tone });
  }
  const cap = setLesson ? picked.length : 2;
  return picked.slice(0, cap).map((row) => ({ type: "tone" as const, itemId: row.id, tone: row.tone }));
}

function radicalItems(lessonId: string, targets: string[]): ExerciseItem[] {
  const singles: string[] = [];
  const compounds: string[] = [];
  for (const id of targets) {
    const hanzi = [...(getLearnable(id)?.hanzi ?? "")];
    if (hanzi.length === 1) singles.push(id);
    else if (hanzi.length > 1) compounds.push(id);
  }
  const found: { char: string; radicalId: string; itemId: string }[] = [];
  for (const id of [...singles, ...compounds]) {
    const hanzi = [...(getLearnable(id)?.hanzi ?? "")];
    const look = hanzi.length === 1 ? hanzi : hanzi.slice(0, 1);
    for (const char of look) {
      const radical = radicalIsMeaningful(char) ? radicalFor(char) : undefined;
      if (radical && !found.some((row) => row.char === char)) found.push({ char, radicalId: radical.id, itemId: id });
    }
  }
  return found.slice(0, 2).map((row) => {
    const options = [row.radicalId];
    for (const radical of allRadicals()) {
      if (!options.includes(radical.id)) options.push(radical.id);
      if (options.length === 4) break;
    }
    return { type: "radical" as const, char: row.char, radicalId: row.radicalId, itemId: row.itemId, options: shuffle(options, `${lessonId}:rad:${row.char}`) };
  });
}

function strokeTarget(targets: string[]): { char: string; itemId: string } | null {
  return pickStroke(targets.map((id) => ({ id, hanzi: getLearnable(id)?.hanzi ?? "" })));
}

const COMPONENT_POOL = ["亻", "女", "口", "氵", "扌", "日", "月", "木", "土", "门", "宀", "辶", "讠", "心", "火", "目", "田", "子", "寸", "也", "马", "巴", "力", "丁", "工", "又", "儿", "夕", "十", "大", "云", "玉"];

function componentItem(char: string, itemId: string, seed: string): ExerciseItem | null {
  const parts = characterNote(char)?.parts.split(" + ").filter(Boolean) ?? [];
  if (parts.length < 2) return null;
  const blankIndex = shuffle(parts.map((_, i) => i), `${seed}:part`)[0] ?? 0;
  const answer = parts[blankIndex]!;
  const pattern = parts.map((part, i) => (i === blankIndex ? "____" : part)).join(" + ");
  const used = new Set(parts);
  const distractors = shuffle(COMPONENT_POOL.filter((part) => !used.has(part)), `${seed}:dist`).slice(0, 3);
  return { type: "component", char, itemId, pattern, answer, options: shuffle([answer, ...distractors], `${seed}:opts`) };
}

function writeSentenceItem(char: string, lesson: Lesson, itemId: string | undefined): ExerciseItem | null {
  const pointIds = [lesson.grammarPointId, ...(lesson.extraGrammarPointIds ?? [])].filter((id): id is string => !!id);
  const candidateIds = [...lesson.sentenceIds, ...pointIds.flatMap((id) => getGrammarPoint(id)?.examples ?? [])];
  for (const sentenceId of candidateIds) {
    const sentence = getSentence(sentenceId);
    if (!sentence) continue;
    const tokens = contentTokens(sentence);
    const matches = tokens
      .map((token, blankAt) => ({ token, blankAt, tokenId: token.wordId ?? token.supportId }))
      .filter(({ token }) => [...token.text].includes(char));
    const picked = matches.find((row) => itemId && row.tokenId === itemId) ?? matches[0];
    if (!picked) continue;
    const charIndex = [...picked.token.text].indexOf(char);
    const tokenItemId = picked.tokenId ?? itemId;
    const cue = characterCue(char, tokenItemId);
    const charPinyin = [...picked.token.text].length === 1 ? (picked.token.pinyin ?? cue?.pinyin ?? "") : (cue?.pinyin ?? picked.token.pinyin ?? "");
    if (!charPinyin) continue;
    return {
      type: "write-sentence",
      sentenceId,
      char,
      charPinyin,
      ...(tokenItemId ? { itemId: tokenItemId } : {}),
      blankAt: picked.blankAt,
      charIndex,
    };
  }
  return null;
}

function contextWritingItems(lesson: Lesson, pool: string[]): ExerciseItem[] {
  const items: ExerciseItem[] = [];
  const preferredPool = [...lesson.targetWordIds, ...lesson.supportTargetIds, ...pool];
  for (const char of lesson.writing ?? []) {
    if (!hasStroke(char)) continue;
    const itemId = preferredPool.find((id) => getLearnable(id)?.hanzi.includes(char));
    const write = writeSentenceItem(char, lesson, itemId);
    const noteItemId = itemId ?? (write?.type === "write-sentence" ? write.itemId : undefined);
    if (noteItemId) {
      const comp = componentItem(char, noteItemId, `${lesson.id}:comp:${char}`);
      if (comp) items.push(comp);
    }
    items.push(write ?? (itemId ? { type: "stroke", char, itemId } : { type: "stroke", char }));
  }
  return items;
}

const HSK3_DESCRIBE_SCENES: Record<string, { itemId: string; sentenceId: string; picture: string }> = {
  "h3-u01-l5": { itemId: "w-课本-ke4ben3", sentenceId: "h3-u01-l5-s3", picture: "📘" },
  "h3-u02-l5": { itemId: "w-图书馆-tu2shu1guan3", sentenceId: "h3-u02-l5-s5", picture: "🏛️" },
  "h3-u03-l5": { itemId: "w-洗澡-xi3zao3", sentenceId: "h3-u03-l5-s1", picture: "🛁" },
  "h3-u04-l5": { itemId: "w-饮料-yin3liao4", sentenceId: "h3-u04-l5-s1", picture: "🥤" },
  "h3-u05-l5": { itemId: "w-以后-yi3hou4", sentenceId: "h3-u05-l5-s1", picture: "⏰" },
  "h3-u06-l5": { itemId: "w-月亮-yue4liang5", sentenceId: "h3-u06-l5-s5", picture: "🌕" },
  "h3-u07-l5": { itemId: "w-国家-guo2jia1", sentenceId: "h3-u07-l5-s1", picture: "🗺️" },
  "h3-u08-l5": { itemId: "w-行李-xing2li5", sentenceId: "h3-u08-l5-s4", picture: "🧳" },
  "h3-u09-l5": { itemId: "w-相机-xiang4ji1", sentenceId: "h3-u09-l5-s4", picture: "📷" },
  "h3-u10-l4": { itemId: "w-照片-zhao4pian4", sentenceId: "h3-u10-l4-s1", picture: "📸" },
  "h3-u11-l5": { itemId: "w-发烧-fa1shao1", sentenceId: "h3-u11-l5-s4", picture: "🤒" },
  "h3-u12-l5": { itemId: "w-比赛-bi3sai4", sentenceId: "h3-u12-l5-s5", picture: "⚽" },
  "h3-u13-l5": { itemId: "w-画家-hua4jia1", sentenceId: "h3-u13-l5-s1", picture: "🧑‍🎨" },
  "h3-u14-l5": { itemId: "w-邮件-you2jian4", sentenceId: "h3-u14-l5-s1", picture: "✉️" },
  "h3-u15-l5": { itemId: "w-好像-hao3xiang4", sentenceId: "h3-u15-l5-s2", picture: "🌧️" },
  "h3-u16-l5": { itemId: "w-不见-bu4jian4", sentenceId: "h3-u16-l5-s3", picture: "📱" },
  "h3-u17-l5": { itemId: "w-水果-shui3guo3", sentenceId: "h3-u17-l5-s3", picture: "🍎" },
  "h3-u18-l5": { itemId: "w-银行-yin2hang2", sentenceId: "h3-u18-l5-s4", picture: "🏦" },
  "h3-u19-l5": { itemId: "w-安静-an1jing4", sentenceId: "h3-u19-l5-s1", picture: "🤫" },
  "h3-u20-l4": { itemId: "w-生活-sheng1huo2", sentenceId: "h3-u20-l4-s1", picture: "🏙️" },
  "h3-u21-l3": { itemId: "w-鸟-niao3", sentenceId: "h3-u21-l3-s4", picture: "🐦" },
  "h3-u22-l4": { itemId: "w-教室-jiao4shi4", sentenceId: "h3-u22-l4-s3", picture: "🏫" },
};

function describeImageItem(unit: Unit, lesson: Lesson): ExerciseItem | null {
  if (unit.levelId !== "hsk3-2025") return null;
  if (unit.lessons[unit.lessons.length - 1]?.id !== lesson.id) return null;
  const scene = HSK3_DESCRIBE_SCENES[lesson.id];
  if (!scene || !getSentence(scene.sentenceId) || !getLearnable(scene.itemId)) return null;
  return { type: "describe-image", ...scene };
}

export function assembleReview(unit: Unit, review: Review): ExerciseItem[] {
  const targetIds = [...new Set(unit.lessons.flatMap((lesson) => lesson.targetWordIds))];
  const items: ExerciseItem[] = [];
  const dialogue = getDialogue(review.dialogueId);
  for (const line of dialogue?.lines ?? []) {
    items.push({ type: "line", sentenceId: line.id });
  }
  const matchIds = targetIds.slice(0, 4);
  if (matchIds.length >= 2) items.push({ type: "match", itemIds: matchIds });
  for (const id of targetIds.slice(0, 8)) {
    items.push(meaningItem(id, targetIds, `${review.id}:meaning:${id}`));
  }
  const longest = pickBuildSentence(review.sentenceIds, targetIds, new Set());
  const first = longest?.id ?? review.sentenceIds[0];
  const second = review.sentenceIds.find((id) => id !== first) ?? first;
  if (first) {
    const built = buildItem(first, `${review.id}:build:${first}`, targetIds);
    if (built) items.push(built);
  }
  if (second) {
    const blank = blankItem(second, review.sentenceIds, targetIds, `${review.id}:blank:${second}`);
    if (blank) items.push(blank);
  }
  return items;
}

export function lessonTargets(lesson: Lesson): string[] {
  return [...lesson.targetWordIds, ...lesson.supportTargetIds];
}

export function unitTargets(unit: Unit): string[] {
  return [...new Set(unit.lessons.flatMap((l) => lessonTargets(l)))];
}

/**
 * "Test out" of a unit: meaning for up to 8 words, pinyin for 3, and one
 * sentence to build. No teaching cards. Passing (80%) marks the unit as known.
 */
export function assembleUnitTest(unit: Unit): ExerciseItem[] {
  const last = unit.lessons[unit.lessons.length - 1];
  const pool = last ? introducedIds(last.id) : [];
  const targets = unitTargets(unit).filter((id) => getLearnable(id));
  const picked = shuffle(targets, `${unit.id}:test`).slice(0, 8);
  const items: ExerciseItem[] = picked.map((id) => meaningItem(id, shuffle(pool.filter((other) => other !== id), `${unit.id}:test:${id}`), `${unit.id}:test:meaning:${id}`));
  for (const id of picked.slice(0, 3)) items.push(pinyinItem(id, targets, pool, `${unit.id}:test:pinyin:${id}`));
  const sentence = pickBuildSentence(unit.review.sentenceIds, targets, new Set());
  if (sentence) {
    const built = buildItem(sentence.id, `${unit.id}:test:build`, pool);
    if (built) items.push(built);
  }
  return shuffle(items, `${unit.id}:test:order`);
}
