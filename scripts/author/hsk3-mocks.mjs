/**
 * Builds content/exams/hsk3-mocks.json from scripts/author/hsk3-mock-*.mjs.
 * Validates tokens/pinyin against HSK 1-3 lexicon, grammar ids, stroke files, and copy.
 * Run: node --import tsx scripts/author/hsk3-mocks.mjs
 */
import { existsSync, writeFileSync } from "node:fs";
import { createHsk3Context } from "./hsk3-exam-helpers.mjs";
import { mock1 } from "./hsk3-mock-1.mjs";
import { mock2 } from "./hsk3-mock-2.mjs";
import { mock3 } from "./hsk3-mock-3.mjs";

const { lexicon, glyphs, taughtIds, errors, chooseWord, buildText, collectWordIds, checkCopy, checkGrammarIds } = createHsk3Context();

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
            [...token.text].forEach((ch, cIdx) => {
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
          return {
            prompt,
            blankAt,
            charIndex,
            charPinyin,
            targetChar,
            ...(item.meaning ? { meaning: item.meaning } : {}),
            difficulty,
            grammarIds: item.grammarIds ?? [],
            wordIds: collectWordIds(prompt),
            review: "pending",
          };
        }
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
        return {
          prompt: cue,
          blankAt,
          choices,
          answer: item.answer,
          difficulty,
          grammarIds: item.grammarIds ?? [],
          wordIds: collectWordIds(cue, ...choices.filter((c) => "tokens" in c)),
          review: "pending",
        };
      }

      return {
        ...(isListen ? { transcript: cue } : { prompt: cue }),
        ...(question ? { question } : {}),
        choices,
        answer: item.answer,
        difficulty,
        grammarIds: item.grammarIds ?? [],
        wordIds: collectWordIds(cue, question, ...choices.filter((c) => "tokens" in c)),
        review: "pending",
      };
    });
    return { type: section.type, items };
  });

  return {
    id: spec.id,
    hskLevel: 3,
    title: spec.title,
    timings: { listening: 23, transfer: 3, reading: 30, writing: 20 },
    sections,
  };
}

const built = [mock1, mock2, mock3].map(buildMock);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

writeFileSync("content/exams/hsk3-mocks.json", `${JSON.stringify({ exams: built }, null, 2)}\n`);
console.log(`Built ${built.length} HSK 3 mocks (${built.map((e) => e.sections.reduce((s, x) => s + x.items.length, 0)).join(" / ")} items).`);
