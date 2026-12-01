/**
 * Builds content/exams/hsk2-mocks.json from scripts/author/hsk2-mock-*.mjs.
 * Resolves tokens and sandhi pinyin against the lexicon and checks HSK 1+2 vocabulary,
 * grammar point ids, stroke-pack target chars, and bilingual copy.
 * Run: node --import tsx scripts/author/hsk2-mocks.mjs
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { vocabularyThrough, segment, tokenPinyin, sentencePinyin } from "../validate/linguistic.mjs";
import { copyProblems } from "../validate/copy.mjs";
import { mock1 } from "./hsk2-mock-1.mjs";
import { mock2 } from "./hsk2-mock-2.mjs";
import { mock3 } from "./hsk2-mock-3.mjs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const rawWords = read("content/lexicon/words.json");
const words = Array.isArray(rawWords) ? rawWords : rawWords.words;
const lexicon = vocabularyThrough(words, 2);
const namesSet = new Set(read("content/lexicon/names.json").names);
const grammarSet = new Set(read("content/grammar/points.json").points.map((p) => p.id));
const glyphs = new Map(read("content/lexicon/characters.json").characters.map((c) => [c.hanzi, c]));
const c1 = read("content/levels/hsk1-2025/curriculum.json");
const c2 = read("content/levels/hsk2-2025/curriculum.json");
const taughtIds = new Set(
  [...c1.units, ...c2.units].flatMap((unit) =>
    unit.lessons.flatMap((lesson) => [...lesson.targetWordIds, ...lesson.supportTargetIds]),
  ),
);

const errors = [];

/** Pick the exact lexicon entry when a homograph needs disambiguation via "#de" / "#guo5" / "#2". */
function chooseWord(text, hints = {}) {
  const candidates = lexicon.bySpelling.get(text) ?? [];
  const taughtCandidates = candidates.filter((word) => taughtIds.has(word.id) || namesSet.has(word.hanzi));
  if (hints[text]) {
    const picked = taughtCandidates.find((word) => word.pinyinNumbered === hints[text] || word.id.endsWith(hints[text]));
    if (picked) return picked;
  }
  return taughtCandidates[0] ?? candidates[0];
}

function stripHints(spec) {
  const hints = {};
  const hanzi = spec.replace(/([\u4e00-\u9fff]+)#([a-z0-9-]+)/gi, (_, word, tag) => {
    hints[word] = tag;
    return word;
  });
  return { hanzi, hints };
}

function buildText(spec, where) {
  const { hanzi, hints } = stripHints(spec);
  const parts = segment(hanzi, lexicon);
  const tokens = parts.map((text) => {
    if (/^[\p{P}\p{Z}]+$/u.test(text)) return { kind: "punct", text };
    const word = chooseWord(text, hints);
    if (!word) {
      errors.push(`${where}: unknown token "${text}" in "${hanzi}"`);
      return { kind: "word", text, wordId: `?${text}`, pinyin: "" };
    }
    if (!taughtIds.has(word.id) && !namesSet.has(word.hanzi)) {
      errors.push(`${where}: untaught token "${text}" (${word.id}) in "${hanzi}"`);
    }
    const variant = text !== word.hanzi ? { variantOf: word.hanzi } : {};
    return word.kind === "support"
      ? { kind: "support", text, supportId: word.id, ...variant, pinyin: word.pinyin }
      : { kind: "word", text, wordId: word.id, ...variant, pinyin: word.pinyin };
  });
  const forms = tokenPinyin(tokens, lexicon);
  const withPinyin = tokens.map((token, index) => (token.kind === "punct" ? token : { ...token, pinyin: forms[index] }));
  return { hanzi, pinyin: sentencePinyin(tokens, forms), tokens: withPinyin };
}

function collectWordIds(...texts) {
  const seen = new Set();
  for (const text of texts) {
    for (const token of text?.tokens ?? []) {
      const id = token.wordId ?? token.supportId;
      if (id && !id.startsWith("?")) seen.add(id);
    }
  }
  return [...seen];
}

function checkCopy(loc, where) {
  if (!loc?.en?.trim() || !loc?.es?.trim()) {
    errors.push(`${where}: requires non-empty en and es`);
    return;
  }
  for (const problem of copyProblems(loc.en, "en")) errors.push(`${where}.en: ${problem}`);
  for (const problem of copyProblems(loc.es, "es")) errors.push(`${where}.es: ${problem}`);
}

function checkGrammarIds(ids, where) {
  for (const id of ids ?? []) {
    if (!grammarSet.has(id)) errors.push(`${where}: unknown grammar id ${id}`);
  }
}

function buildChoice(choice, where) {
  if (typeof choice === "string") return buildText(choice, where);
  if (choice && typeof choice === "object" && "picture" in choice) {
    checkCopy(choice.label, `${where}.label`);
    return { picture: choice.picture, label: choice.label };
  }
  errors.push(`${where}: invalid choice`);
  return choice;
}

function buildMock(spec) {
  checkCopy(spec.title, `${spec.id}.title`);
  const seenLocal = new Set();
  const sections = spec.sections.map((section) => {
    const items = section.items.map((item, idx) => {
      const where = `${spec.id}.${section.type}[${idx}]`;
      checkGrammarIds(item.grammarIds, where);
      const difficulty = item.difficulty ?? 2;

      if (section.type.startsWith("write-")) {
        const targetChar = item.targetChar;
        if (!targetChar || [...targetChar].length !== 1 || !glyphs.get(targetChar)?.strokeData || !existsSync(`public/strokes/${targetChar}.json`)) {
          errors.push(`${where}: missing strokeData/file for "${targetChar}"`);
        }
        if (section.type === "write-gap") {
          const prompt = buildText(item.prompt, `${where}.prompt`);
          const content = prompt.tokens.filter((token) => token.kind !== "punct");
          let blankAt = -1;
          let charIndex = -1;
          let hits = 0;
          content.forEach((token, tIdx) => {
            const chars = [...token.text];
            chars.forEach((ch, cIdx) => {
              if (item.blankToken !== undefined ? (tIdx === item.blankToken && ch === targetChar) : ch === targetChar) {
                if (hits === (item.occurrence ?? 0)) {
                  blankAt = tIdx;
                  charIndex = cIdx;
                }
                hits += 1;
              }
            });
          });
          if (blankAt < 0 || charIndex < 0) {
            errors.push(`${where}: targetChar "${targetChar}" not found in "${prompt.hanzi}"`);
          }
          const word = item.word ? chooseWord(item.word) : lexicon.byId.get(content[blankAt]?.wordId ?? content[blankAt]?.supportId);
          const charPinyin = item.charPinyin
            ?? word?.syllables?.find((s, sIdx) => sIdx === charIndex && s.hanzi === targetChar)?.pinyin
            ?? lexicon.bySpelling.get(targetChar)?.[0]?.pinyin
            ?? "";
          if (!charPinyin) errors.push(`${where}: missing charPinyin for "${targetChar}"`);
          if (item.meaning) checkCopy(item.meaning, `${where}.meaning`);
          const wordIds = collectWordIds(prompt);
          return {
            prompt,
            blankAt,
            charIndex,
            charPinyin,
            targetChar,
            ...(item.meaning ? { meaning: item.meaning } : {}),
            difficulty,
            grammarIds: item.grammarIds ?? [],
            wordIds,
            review: "pending",
          };
        }
        // write-word
        checkCopy(item.meaning, `${where}.meaning`);
        const word = chooseWord(item.word);
        if (!word || !taughtIds.has(word.id)) {
          errors.push(`${where}: unknown/untaught target word "${item.word}"`);
        }
        const wordChars = word ? [...word.hanzi] : [];
        const cIndex = item.charIndex ?? wordChars.indexOf(targetChar);
        if (cIndex < 0) errors.push(`${where}: "${targetChar}" not in word "${item.word}"`);
        const cueSlot = wordChars.length > 1
          ? wordChars.map((ch, i) => (i === cIndex ? "＿" : ch)).join("")
          : undefined;
        const charPinyin = item.charPinyin ?? word?.syllables?.[cIndex]?.pinyin ?? "";
        if (!charPinyin) errors.push(`${where}: missing charPinyin for "${targetChar}"`);
        return {
          targetChar,
          charPinyin,
          ...(cueSlot ? { cueSlot } : {}),
          meaning: item.meaning,
          difficulty,
          grammarIds: item.grammarIds ?? [],
          wordIds: word ? [word.id] : [],
          review: "pending",
        };
      }

      const isListen = section.type.startsWith("listen-");
      const cueSpec = isListen ? item.transcript : item.prompt;
      const cue = buildText(cueSpec, `${where}.cue`);
      if (seenLocal.has(cue.hanzi)) errors.push(`${where}: duplicate cue "${cue.hanzi}"`);
      seenLocal.add(cue.hanzi);

      const question = item.question ? buildText(item.question, `${where}.question`) : undefined;
      const choices = item.choices.map((c, cIdx) => buildChoice(c, `${where}.choices[${cIdx}]`));
      if (choices.length !== 3 || !choices[item.answer]) errors.push(`${where}: invalid 3-choice answer`);

      if (section.type === "read-gap") {
        const answerText = choices[item.answer]?.hanzi;
        const content = cue.tokens.filter((token) => token.kind !== "punct");
        const blankAt = content.findIndex((token, idx) => (item.blankToken !== undefined ? idx === item.blankToken : token.text === answerText));
        if (blankAt < 0 || content[blankAt]?.text !== answerText) {
          errors.push(`${where}: answer "${answerText}" not found in "${cue.hanzi}"`);
        }
        const wordIds = collectWordIds(cue, ...choices.filter((c) => "tokens" in c));
        return {
          prompt: cue,
          blankAt,
          choices,
          answer: item.answer,
          difficulty,
          grammarIds: item.grammarIds ?? [],
          wordIds,
          review: "pending",
        };
      }

      const wordIds = collectWordIds(cue, question, ...choices.filter((c) => "tokens" in c));
      return {
        ...(isListen ? { transcript: cue } : { prompt: cue }),
        ...(question ? { question } : {}),
        choices,
        answer: item.answer,
        difficulty,
        grammarIds: item.grammarIds ?? [],
        wordIds,
        review: "pending",
      };
    });
    return { type: section.type, items };
  });

  return {
    id: spec.id,
    hskLevel: 2,
    title: spec.title,
    sections,
  };
}

const specs = [mock1, mock2, mock3];
const built = specs.map(buildMock);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

writeFileSync("content/exams/hsk2-mocks.json", `${JSON.stringify({ exams: built }, null, 2)}\n`);
console.log(`Built ${built.length} HSK 2 mocks (${built.map((e) => e.sections.reduce((s, x) => s + x.items.length, 0)).join(" / ")} items).`);
