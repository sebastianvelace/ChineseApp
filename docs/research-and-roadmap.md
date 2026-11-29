# Hanlu — Learning research, app audit and roadmap

Date: 2026-11-28 · Scope: HSK 1 build at commit `6d46030`

## 1. What the research says

### General learning science
| Principle | Evidence | Implication for Hanlu |
|---|---|---|
| Retrieval practice (testing yourself) | Rated "high utility" by Dunlosky et al. 2013 | Every screen after the teach card should make the learner *produce* something |
| Spacing (distributed practice) | Rated "high utility" by Dunlosky et al. 2013 | FSRS is the right core; make it the daily habit, not an extra |
| Interleaving | Moderate utility | Mix card types and lessons in Practice instead of word-by-word blocks |
| Rereading / highlighting | Low utility | Avoid "read the theory again" screens; replace with checks |
| Desirable difficulty | Recall > recognition for long-term memory | Multiple choice is a warm-up, not the end state |
| Cognitive load | Hou & Jiang 2022: radical markings + stroke animation *together* hurt L2 character learning | Show one aid at a time; let the learner open more |

### Chinese-specific
- **Characters are compositional.** Teaching semantic radicals helps recognition (Taft & Chung 1999; Shen 2005). Phonetic components are weak guides: ~40% match the sound even ignoring tone. Teach semantic components early, phonetic series later and as "hints", not rules.
- **Component mnemonics** are popular but under-tested, especially for writing. Treat them as optional, user-authored notes.
- **Writing from memory** costs time but helps orthographic memory. Tracing over an outline is mostly recognition. Recall requires a blank grid.
- **Tones** are the main pronunciation barrier. High-variability training (many voices) helps some learners, results depend on aptitude. Tones should be trained in **pairs** (disyllabic words), since that is how they appear in speech, and with sandhi (3-3, 不, 一).
- **Input.** Comprehension and incidental vocabulary growth need ~98% known words (Hu & Nation 2000). Chinese lacks graded material at very low levels, so the app can create it from its own vocabulary.
- **Shadowing** improves fluency and prosody, mostly at lower levels (small studies, consistent direction).
- **FSRS** can be personalised: its optimizer fits parameters to the user's history after ~400+ reviews, and target retention can be chosen to trade workload against recall.

## 2. Audit of the current app

The app is past mockup stage. Already shipped:

- Two tracks (HSK 1: 14 units / 42 lessons; Everyday: 6 units / 18 lessons), unlocking in order
- Lesson exercises: teach, meaning, pinyin, tone (first syllable), radical, **stroke-order quiz** (`components/StrokePad.tsx`, hanzi-writer, offline data in `public/strokes/`), build sentence, fill blank, match
- Word page with stroke replay, radicals, example and dictionary sentence
- Practice with **FSRS** (`ts-fsrs`), three cards per word: meaning, pinyin, hanzi
- XP, streak, freezes, daily goal, IndexedDB storage, export/import, offline PWA, en/es

### Gaps, by severity

**High**
1. **Practice is recognition only.** All three card types are 4-option multiple choice (`app/practice/session/page.tsx`). No free recall, no typing, no writing, no listening.
2. **Grading is inferred from speed** (`practiceRating` in `lib/srs.ts`: <4 s Easy, <8 s Good, else Hard). Slow readers get punished, lucky guesses count as Good, and the user can't say "I knew it but it was hard".
3. **Nothing is tunable.** Retention 0.9, 10 new cards/day and 20 per session are constants (`lib/srs.ts`, `lib/practice-queue.ts`).
4. **Audio is browser TTS only.** Every `audio` field in `content/hsk1-words.json` is `null`. Voice quality and availability depend on the device, and some Android/Linux devices have no zh-CN voice at all. No listening exercises exist.
5. **Writing is only tested once per lesson, with the outline visible**, and never comes back in Practice. The stroke quiz result doesn't feed FSRS.

**Medium**
6. Tones: only the first syllable of a word, no tone pairs, no sandhi drills, no production (speaking).
7. No reading beyond single sentences. No graded stories.
8. Radicals: max two per lesson, no component breakdown for each character, no "characters that share this component" view.
9. No stats: retention, forecast, hardest words (leeches), time studied.
10. Distractors are random from seen words, not confusable ones (similar shape, same pinyin, same radical).

**Low**
11. Account sync specified but not built (export/import is the only backup).
12. Content stops at HSK 1. HSK 3.0 (2021 standard) level 1 is larger (~500 words) than old HSK 1 (150). Decide which standard to follow before writing HSK 2 content.

## 3. Ideas (beyond the ones already proposed)

Proposed by you: stroke order (exists, needs depth), videos after theory, very configurable flashcards. Additions:

**Flashcards / memory**
- Card types per word, each on/off: meaning→hanzi, hanzi→meaning, audio→hanzi (listening), hanzi→pinyin (typed), meaning→write (handwriting), tone pair.
- Two answer modes: *quiz* (choices/typing, auto-graded) and *classic* (reveal, then Again/Hard/Good/Easy).
- Settings: target retention (0.80–0.95, with a workload estimate), new cards/day, max reviews/day, session length, show pinyin, card order (due / random / by lesson).
- Custom decks and filters: by unit, by tag, only leeches, only cards I failed today.
- Leech detection (e.g. 8 lapses) with a "relearn" flow: back to the word page, add a mnemonic, reset.
- FSRS optimizer once the user has ~400 reviews (run on device or in the backend).
- Confusable distractors (形近字: 人/入/八, 己/已, 买/卖).

**Characters**
- Writing ladder per character: watch → trace (outline) → recall (blank grid). Mistake count from hanzi-writer (`onMistake`, `totalMistakes`) becomes the FSRS rating.
- Component tree for every character + "family" view (all known characters containing 口).
- Personal mnemonic notes on each character, optionally with suggested stories.
- One-aid-at-a-time rule (from the cognitive-load study): animation and radical highlight never on screen together by default.

**Listening and speaking**
- Recorded native audio (several voices for tone variety). Short term: pre-generated neural TTS stored as files so it works offline and sounds the same everywhere.
- Tone pair drills (20 combinations), minimal pairs (mǎi/mài), sandhi drills.
- Listening cards: hear → pick hanzi/meaning; dictation for sentences.
- Shadowing mode: play sentence, record yourself, play both back; later add pitch-contour comparison.
- Speech recognition for speaking checks (Web Speech API where available; note it's unreliable for tones).

**Input**
- Graded micro-stories built only from words the user already knows (98% rule), unlocked per unit.
- Tap any word in any sentence → popup with meaning, audio, add-to-deck.
- Curated video section after each lesson's theory (see 4.3).

**Motivation and feedback**
- Stats page: reviews/day heatmap, retention by card type, forecast of due cards, hardest words.
- "Can-do" goals per unit ("you can now order a drink") instead of only XP.
- Study reminders (PWA notifications) at a chosen time.

## 4. Immediate action plan

Order chosen by impact on learning per hour of work, and because steps 1–2 change the data model that later steps rely on.

### Step 1 — Flashcard engine v2 (largest learning impact)
- Move constants to a `PracticeSettings` object stored with progress (retention, new/day, reviews/day, session size, enabled card types, answer mode). Add a migration in `lib/progress-schema.ts`.
- Add answer mode *classic*: reveal + 4 grade buttons. Keep *quiz* mode but stop grading purely by time: wrong → Again, right → Good, and let the user bump to Hard/Easy on the feedback screen.
- Add card type `listen` (audio → hanzi) and `write` (meaning → blank grid).
- Settings screen under Me → Practice.
- Tests: queue respects settings, migration keeps existing cards, rating mapping.

### Step 2 — Writing ladder
- `StrokePad` gains `mode: "trace" | "recall"` (outline on/off) and reports `totalMistakes`.
- Rating: 0 mistakes → Good (Easy if fast), 1–3 → Hard, gave up / >3 → Again.
- Lessons use trace; Practice `write` cards use recall.

### Step 3 — Videos after theory
- Content schema: `lesson.videos: { youtubeId, start?, end?, title: Localized, channel, lang }[]`, validated by `npm run lint:content`.
- Embed with `youtube-nocookie.com`, lazy-loaded behind a thumbnail (privacy + performance). When offline, show "available online" instead of a broken frame.
- Curate 1–2 short clips per unit (tones, grammar point, culture). Link only to the original channel's videos: no re-hosting.

### Step 4 — Audio and tones
- Generate audio for the 150 words + sentences, store as files in `public/audio/`, fill the `audio` fields, fall back to TTS.
- Tone pair drill as a new exercise type and practice card.

### Step 5 — Stats + leeches
- Stats page from the existing review log, and leech flag + relearn flow.

### Later
Graded stories, shadowing with recording, component families, confusable distractors, account sync, HSK 2 (after choosing HSK 2.0 vs 3.0).

## Sources
- [Dunlosky et al. 2013, PubMed](https://www.pubmed.gov/26173288/) · [AFT summary](https://www.aft.org/ae/fall2013/dunlosky)
- [Hou & Jiang 2022 — radical markings and stroke animations interfere](https://pmc.ncbi.nlm.nih.gov/articles/PMC9403612)
- [He — reliability of phonetic components](https://e-flt.nus.edu.sg/v15n22018/he.pdf)
- [Chang et al. 2022 — visual mnemonics for similar characters](https://pmc.ncbi.nlm.nih.gov/articles/PMC9125332)
- [Component mnemonics for writing, pilot study](https://arxiv.org/pdf/2611.01973)
- [Zeng 2022 — L2 character recognition development](https://cora.ucc.ie/server/api/core/bitstreams/0fb88b43-d3d6-481f-a687-81144be876e0/content)
- [HVPT and tone aptitude](https://pmc.ncbi.nlm.nih.gov/articles/PMC4243698) · [High vs low talker variability, UCL](https://discovery-pp.ucl.ac.uk/10081967/1/The%20effects%20of%20high%20versus%20low%20talker%20variability%20and%20individual%20aptitude%20on%20phonetic%20training%20of%20Mandarin%20lexical%20tones.pdf)
- [Hacking Chinese — extensive reading and 98%](https://www.hackingchinese.com/introduction-extensive-reading-chinese-learners/) · [DLIFLC — free voluntary reading](https://www.dliflc.edu/ojs/dialog/article/download/23/17)
- [Shadowing review, SAGE](https://journals.sagepub.com/doi/10.1177/0033688218771380) · [Oxford systematic review](https://ora.ox.ac.uk/objects/uuid:3104cae1-3a6b-400a-b173-de44384238d2)
- [FSRS optimal retention](https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-optimal-retention)
