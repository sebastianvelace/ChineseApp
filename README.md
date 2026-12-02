# Hanlu 汉路

Mobile-first web app for learning Mandarin Chinese, in Spanish or English. It offers complete courses covering the **2025 HSK 1 (300 words), HSK 2 (204 new words), and HSK 3 (507 new words)** syllabi, plus an Everyday path, spaced repetition, writing practice, graded readings, full mock exams, and oral practice. Progress stays on the device; no account is needed.

Live: https://hanlu-alpha.vercel.app

## Features

**Learn**
- Two paths: **HSK** (2025 HSK 1, HSK 2, and HSK 3 levels, with a level selector, soft locks, and entry placement gates) and **Everyday** (situations and conversations for real life first).
- Units shown as cards with their topics and a progress line. Each lesson opens with "what you'll learn" and ends with "what you learned".
- Exercises: meaning, pinyin, tones (by ear, no tone marks on screen), sentence building with distractor tiles, fill in the blank, matching, radicals, character component completion, traced stroke order, sentence-context character recall (`StrokePad`), and HSK 3 rubric-evaluated picture description (`describe-image`).
- Missed questions come back in a review phase; a failed attempt shows the words you missed and a "review only my mistakes" drill.
- Onboarding with a one-minute mini-lesson, an extended placement test covering HSK 1–3 (plus 8-question level gates into HSK 2 and HSK 3), and checks to skip a unit or a lesson with familiar words.
- Mock exams: two HSK 1 mocks (40 questions), three HSK 2 mocks (60 questions), three HSK 3 mocks (70 questions: 30 listening + 30 reading + 10 free-grid / IME writing with slot-only pinyin), and one HSK 3 speaking mock (15 items with `MediaRecorder`, optional WebAudio YIN pitch analysis, model comparison, no-mic mode, and self-evaluation rubric).
- Character composition notes (好 = 女 + 子) across all 250 HSK 1–3 handwriting glyphs.

**Practice**
- FSRS spaced repetition (`ts-fsrs`) with five card types: meaning, pinyin, characters, listening and writing from memory.
- Quiz, typed (pinyin with tone numbers or marks, meanings with typo tolerance) or classic self-graded mode.
- Adjustable target retention, new cards per day and session size. The Practice tab shows how many words are due.

**Train**
- Pinyin and tones: the four tones, tone pairs, tricky initials and finals, tone changes (不, 一, 3+3) and pinyin dictation.
- Grammar by topic: questions, measure words, 不 vs 没, 的, word order, particles, plus 比 and previews of 把 and 被. Every wrong option explains why.
- Situations: short real-life conversations where you pick your reply.

**Read**
- Graded HSK 1 (20+), HSK 2 (25), and HSK 3 (42) readings (narratives, notices, notes, emails, schedules, service dialogues) with HSK 1/2/3 level filters and comprehension checks, validated at ≥98% known words per unit placement.
- Pinyin above each word, simplified/traditional, word spacing, text size, sentence translation on tap, per-word card with strokes and "add to my review", and read-aloud with the current sentence highlighted (0.5×–1.5×).

**Everywhere**
- Daily goal, streak with freezes, XP and levels, with first-run explanations instead of empty zeros.
- Three daily quests tied to learning actions and 16 achievements.
- Pinyin that hides on words you have mastered (Always / Auto / Never).
- Light and dark mode, reduced motion and transparency, AA contrast, keyboard and screen reader support.
- Works offline after the first visit (production build).
- Optional account (Google or an email link) that syncs progress across devices; local and cloud progress are merged so nothing is lost.

Audio uses the browser's Chinese voice. If the browser has none, the app says so instead of failing silently.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:4317 for the landing page, or http://localhost:4317/app for the app.

Offline mode needs a production server:

```bash
npm run build
npm start
```

## Optional accounts (Supabase)

Guests need nothing. To enable sign-in and sync, set these public values (they are safe in the browser; row level security protects the data):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

The table and its policies are in `supabase/migrations/`. Google sign-in is configured in the Supabase dashboard (Authentication → Providers) with an OAuth client whose redirect URI is `https://<project>.supabase.co/auth/v1/callback`; add the site URL and `/**` redirect URLs under Authentication → URL Configuration.

## Checks

```bash
npm run lint:content      # references, copy, pinyin and known words
npm run validate:i1       # strict i+1 word introduction checks
npm run validate:pinyin   # segmentation and sandhi pinyin checks
npm run validate:themes   # unit & lesson theme tag checks
npm run validate:sentences
COVERAGE_STRICT=1 npm run coverage  # generates docs/coverage.md (strict through HSK 3)
npm run content:index     # refresh after editing content IDs
npm test                  # unit tests (node:test)
npm run lint
npm run build
npm run test:e2e          # Playwright; set E2E_PRODUCTION=1 to run against `npm start`
```

If Playwright's own Chromium is not installed, point it at a local Chrome with `CHROME_PATH=/usr/bin/google-chrome`. GitHub Actions runs all of these on every push and pull request. Pushes to `main` deploy to Vercel.

## Project structure

| Path | What it holds |
|---|---|
| `app/` | `/` landing; the app under `/app`: learn, unit, lesson, test, placement, practice, pinyin, grammar, situations, read, word, me, login, onboarding (old paths redirect) |
| `components/` | Player (lessons), Reader, StrokePad, Sheet, SideRail and UI primitives |
| `lib/` | Pure logic with tests: lesson assembly, FSRS scheduling and queue, progress rules and migrations, answer checking, placement, readings, springs, i18n |
| `content/` | Curriculum, words, sentences, radicals, character notes, readings |
| `docs/` | [Design system](docs/design-system.md), [decisions](docs/decisions.md), [coverage](docs/coverage.md), [research and roadmap](docs/research-and-roadmap.md) |
| `tests/e2e/` | Playwright flows: onboarding, lesson pass, placement, reader, export/import, offline |

All interface text lives in `lib/i18n.tsx` (`es` uses neutral Latin American Spanish with *tú*).

## Content review

See the [native speaker review queue](docs/review-queue.md) for content awaiting review and the [coverage report](docs/coverage.md) for progress against the 2025 syllabus.

## License

Code and original content: [MIT](LICENSE).

Stroke-order data in `public/strokes/` comes from [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) (Make Me a Hanzi) and keeps its own license, the Arphic Public License ([public/strokes/ARPHICPL.TXT](public/strokes/ARPHICPL.TXT)).
