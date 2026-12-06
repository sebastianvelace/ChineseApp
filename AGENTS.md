<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Hanlu

Mandarin learning PWA for Spanish and English speakers, covering HSK 1–3 (2025 syllabus). Built with Next.js 16 (App Router), React 19, Tailwind v4 and `ts-fsrs`. Progress lives in the browser (`localStorage`, key `hanlu-progress-v1`), with optional Supabase sync. Course content is JSON in `content/`.

Run it with `npm run dev` on port 4317 (http://localhost:4317/app). Live at https://hanlu-alpha.vercel.app; every push to `main` deploys to Vercel.

This file is the guide for anyone changing the app, person or coding agent. The [README](README.md) lists the features; [docs/decisions.md](docs/decisions.md) explains why things are the way they are.

## Map of the app

| Tab | Route | Main files |
|---|---|---|
| Learn | `/app/learn`, `/app/unit/*`, `/app/lesson/*` | `components/Player.tsx`, `lib/assemble.ts`, `content/levels/` |
| Practice (words and reviews only) | `/app/practice`, `/app/word/*` | `lib/srs.ts`, `lib/mastery.ts`, `components/WordLookupSheet.tsx` |
| Grammar | `/app/grammar`, `/app/grammar/[id]`, `/app/guides/[id]`, `/app/pinyin` | `app/app/grammar/page.tsx`, `components/GrammarPoint.tsx`, `components/GuideBook.tsx`, `lib/grammar.ts`, `lib/guides.ts` |
| Read | `/app/read`, `/app/situations` | `components/Reader.tsx`, `lib/readings.ts`, `content/situations.json` |
| Me | `/app/me` | settings, sync, export/import |

The tabs and which routes light up each one are in `components/Shell.tsx`. `/app/guides` (the old list) redirects to `/app/grammar`.

### Grammar tab layout
- One picker on top: **Basics** or **HSK 1–3**. Without `?level=` it opens on the learner's own HSK level (`activeHskLevelFor`); `?level=basics` opens the basics.
- **Basics**: study sheets with no HSK level, one line each, grouped by folder (pronunciation, radicals, strokes, twins), plus the pinyin trainer.
- **A level**: review sheets that have a `level` and topic hubs (`content/grammar/hubs.json`) as cards, then every syllabus point (`content/grammar/points.json`) grouped by chapter (`grammarCategory` in `lib/grammar.ts`).
- The level is read with `useSearchParams` inside a `Suspense`: on a client navigation Next renders the page before `window.location` changes, so reading `window.location` there gives the old URL.

## Common changes

### Edit or add a study sheet (`content/guides/*.json`)
1. One JSON file per sheet; the type is `Guide` in `lib/guides.ts`. Layouts:
   - `rows`: one rule per row, with a title and an explanation.
   - `grid`: compact tiles.
   - `compare`: 2 to 4 look-alike characters side by side.
2. A new file also needs its import and an entry in `GUIDES` in `lib/guides.ts`, in plan order.
3. `folder` picks the group. A sheet with `level: 1 | 2 | 3` shows under that HSK level instead of Fundamentals.
4. Every example has `hanzi` (what the voice reads; whole sentences may end in `，。？！`), `pinyin`, and an optional bilingual `gloss`. If the hanzi is a course word, its pinyin must match the course (`lib/guides.test.ts` checks this).
5. `strokes: "字"` on a row animates that character's stroke order. Run `node scripts/fetch-strokes.mjs` afterwards so it works offline.
6. Twin (`compare`) pages also feed the "Don't mix them up" warnings on word pages (`twinsOf` in `lib/guides.ts`).
7. The sheets were adapted from a mnemonic study plan, and some claims in the originals were wrong: 辶 is not a form of 走, simplified 听 and 买 have no 耳 or 贝. Check character facts against a dictionary before copying.

### Add a grammar video (`content/grammar/videos.json`)
1. Add `{ "point": "<grammar point id>", "youtube": "<11-char id>", "lang": "es" | "en", "title": "", "channel": "" }`. One video per point; Spanish first.
2. Run `node scripts/check-videos.mjs --update`. It confirms the video exists and fills the title and channel from YouTube's oEmbed.
3. The oEmbed title is the original one, so use it to confirm the language. YouTube search translates titles, so a video found through search can look Spanish and be English.
4. `npm run check:videos` (without `--update`) fails if a video disappears or changes, so run it now and then.

### Grammar points (`content/grammar/points.json`)
Small text fixes can go straight into the JSON. HSK 2 and HSK 3 points are rewritten by `scripts/author/hsk2-course.mjs` and `scripts/author/hsk3-course.mjs`, so a change that must survive regeneration belongs in those scripts. After changing ids, run `npm run content:index`.

### Pinyin
- The lexicon (`content/lexicon/words.json`) is the source: each word's `syllables` hold the numbered reading. Course rows copy it into their tokens and sentence line.
- After fixing a word, run `npm run content:pinyin` (`scripts/sync-pinyin.mjs`) to carry the change into every sentence, reading, dialogue and mock. `--check` (part of `lint:content`) fails while anything is out of date.
- Written words take an apostrophe before an a, o or e syllable (kě'ài); `renderWord` in `lib/sandhi.ts` does it.
- `lib/pinyin-source.test.ts` checks every syllabus word against the official HSK 3.0 table and its CEDICT reading. Word ids keep their original reading, even when it was wrong, so saved progress still finds them.
- A homograph in a generated sentence picks its reading with `prefer` (`{ prefer: { 得: "dei3" } }`) in `scripts/author/hsk3-units-*.mjs`.

### Interface text (`lib/i18n.tsx`)
- Every string goes in both `en` and `es`. Spanish is neutral Latin American with *tú*.
- A string with `{count}` needs a `#one` form, or an entry in `SAME_FOR_ANY_COUNT` in `lib/i18n-plural.test.ts` if it reads right with any number.
- Components never hold literal text.

### Mastery and reviews
`lib/mastery.ts` defines the rules:
- The percent is the FSRS chance of recalling a word today.
- "Mastered" means correct recall on 3 different days since the last miss, or FSRS stability of 21 days.
- Lesson answers don't count as recall days.

Change the rules there and in `lib/mastery.test.ts` together.

### Audio
- Any hanzi can be tappable with `Speakable` (`components/SpeechButton.tsx`). Answer options must stay silent so they don't give away the answer.
- `lib/speech.ts` uses the browser's Mandarin voice when available. Without a usable Mandarin voice, `lib/mandarin-clips.ts` resolves the corresponding MP3, including pronunciation-specific variants. The first unit downloads in the background and the service worker caches other clips on demand. Regenerate the catalog after adding spoken content using [the audio workflow](docs/mandarin-audio.md).

### Course text and bundle weight
- Curricula and the lexicon ship with every page. Sentences, dialogues and readings (most of the course's weight) are one chunk per level, loaded on demand by `lib/course-text.ts`.
- A screen that reads them (`getSentence`, `getDialogue`, `exampleSentence`, `lib/readings.ts`) must render inside `<CourseText>` (`components/CourseText.tsx`), or call `useCourseText`. Lessons load only their level and the earlier ones of the track (`textLevelsFor`).
- Server code and scripts call `await loadCourseText()` first; unit tests get every level from `lib/test-setup.ts`.
- Lists of mock exams read `content/exams/catalog.json` (`lib/exam-catalog.ts`), not the exams. Add a new mock to the catalog too; `lib/exam-catalog.test.ts` checks it.

### Offline
- `public/sw.js` caches the app shell. `lib/warm-shell.ts` lists the pages warmed for offline use, guide pages included.
- Course text levels are fetched once after the worker takes control (`components/RegisterSW.tsx`), so lessons and readings open offline.
- Stroke files are cached after activation, through the `warm-strokes` message from `components/RegisterSW.tsx`, so install never waits on hundreds of files.
- Bump the cache name in `sw.js` when you change what it caches.
- Links that only work online (like YouTube) should hide offline; see `useOnline` in `lib/online.ts`.

## Conventions
- Code, identifiers, comments, docs and commit messages are in English.
- Use conventional commits: `feat(grammar): …`, `fix(offline): …`, `docs: …`.
- Work on `main`.
- Logic lives in `lib/` with a `*.test.ts` next to it. Components stay thin.
- Mobile first, and it must also work in landscape and on desktop. Use the tokens and components in [docs/design-system.md](docs/design-system.md).
- `.speakable` CSS is unlayered, so it beats Tailwind utilities. Don't add `font` or `color` to it.

## Before you commit

```bash
npx tsc --noEmit
npm run lint
npm test                 # unit tests, ~280
npm run lint:content     # when you touch content/
npm run build
```

There is no CI and no end-to-end suite: these checks run locally before a commit, and behaviour is tested in `lib/`. Pushes to `main` deploy to Vercel.
