# Hanlu 汉路

Mobile-first web app for learning Mandarin Chinese, in Spanish or English. It offers a course covering the 300 vocabulary entries in the 2025 HSK 1 syllabus, plus an Everyday path, spaced repetition, writing practice and graded readings. Progress stays on the device; no account is needed.

Live: https://hanlu-alpha.vercel.app

## Features

**Learn**
- Two paths: **HSK** (the 2025 HSK 1 track) and **Everyday** (phrases for real situations first).
- Units shown as cards with their topics and a progress line. Each lesson opens with "what you'll learn" and ends with "what you learned".
- Exercises: meaning, pinyin, tones (by ear, no tone marks on screen), sentence building with distractor tiles, fill in the blank, matching, radicals, and stroke order with per-stroke feedback.
- Missed questions come back in a review phase; a failed attempt shows the words you missed and a "review only my mistakes" drill.
- Onboarding with a one-minute mini-lesson, a placement test, and checks to skip a unit or a lesson with familiar words.
- Two original HSK 1 mock exams with 40 questions each, timed or untimed practice, and a reading-only option.
- Character composition notes (好 = 女 + 子) instead of forced radical hints.

**Practice**
- FSRS spaced repetition (`ts-fsrs`) with five card types: meaning, pinyin, characters, listening and writing from memory.
- Quiz, typed (pinyin with tone numbers or marks, meanings with typo tolerance) or classic self-graded mode.
- Adjustable target retention, new cards per day and session size. The Practice tab shows how many words are due.

**Train**
- Pinyin and tones: the four tones, tone pairs, tricky initials and finals, tone changes (不, 一, 3+3) and pinyin dictation.
- Grammar by topic: questions, measure words, 不 vs 没, 的, word order, particles, plus 比 and previews of 把 and 被. Every wrong option explains why.
- Situations: short real-life conversations where you pick your reply.

**Read**
- Twenty new graded HSK 1 readings plus the original library, with vocabulary checked at each placement in both tracks.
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
npm run lint:content   # references, copy, pinyin and known words
npm run coverage       # generates docs/coverage.md
npm run content:index  # refresh after editing content IDs
npm test               # unit tests (node:test)
npm run lint
npm run build
npm run test:e2e       # Playwright; set E2E_PRODUCTION=1 to run against `npm start`
```

If Playwright's own Chromium is not installed, point it at a local Chrome with `CHROME_PATH=/usr/bin/google-chrome`. GitHub Actions runs all of these on every push and pull request. Pushes to `main` deploy to Vercel.

## Project structure

| Path | What it holds |
|---|---|
| `app/` | `/` landing; the app under `/app`: learn, unit, lesson, test, placement, practice, pinyin, grammar, situations, read, word, me, login, onboarding (old paths redirect) |
| `components/` | Player (lessons), Reader, StrokePad, Sheet, SideRail and UI primitives |
| `lib/` | Pure logic with tests: lesson assembly, FSRS scheduling and queue, progress rules and migrations, answer checking, placement, readings, springs, i18n |
| `content/` | Curriculum, words, sentences, radicals, character notes, readings |
| `docs/` | [Design system](docs/design-system.md), [research and roadmap](docs/research-and-roadmap.md) |
| `tests/e2e/` | Playwright flows: onboarding, lesson pass, placement, reader, export/import, offline |

All interface text lives in `lib/i18n.tsx` (`es` uses neutral Latin American Spanish with *tú*).

## Content review

See the [native speaker review queue](docs/review-queue.md) for content awaiting review and the [coverage report](docs/coverage.md) for progress against the 2025 syllabus.

## License

Code and original content: [MIT](LICENSE).

Stroke-order data in `public/strokes/` comes from [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) (Make Me a Hanzi) and keeps its own license, the Arphic Public License ([public/strokes/ARPHICPL.TXT](public/strokes/ARPHICPL.TXT)).
