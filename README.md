# Hanlu 汉路

Mobile-first web app for learning Mandarin Chinese, in Spanish or English. It offers complete courses covering the **2025 HSK 1 (300 words), HSK 2 (204 new words), and HSK 3 (507 new words)** syllabi, plus an Everyday path, spaced repetition with a per-word mastery percent, a Grammar tab with visual study sheets and the full HSK 1–3 grammar syllabus, writing practice, graded readings, full mock exams, and oral practice. Progress stays on the device; no account is needed.

Live: https://hanlu-alpha.vercel.app

Want to change something? Start with [AGENTS.md](AGENTS.md): it maps where everything lives and how to add content, for people and for coding agents alike.

## Features

The app has five tabs: **Learn**, **Practice**, **Grammar**, **Read** and **Me**.

**Learn**
- Two paths: **HSK** (2025 HSK 1, HSK 2, and HSK 3 levels, with a level selector, soft locks, and entry placement gates) and **Everyday** (situations and conversations for real life first).
- Units shown as cards with their topics and a progress line. Each lesson opens with "what you'll learn" and ends with "what you learned".
- Exercises: meaning, pinyin, tones (by ear, no tone marks on screen), sentence building with distractor tiles, fill in the blank, matching, radicals, character component completion, traced stroke order, sentence-context character recall (`StrokePad`), and HSK 3 rubric-evaluated picture description (`describe-image`).
- A lesson passes at 70%. A retry repeats only the exercises you missed, without the teaching cards.
- Unit exams cover every lesson of the unit, plus its extra grammar.
- A weekly "tricky words" card offers a 60-second rescue review of the words you miss most.
- Onboarding with a one-minute mini-lesson, an extended placement test covering HSK 1–3 (plus 8-question level gates into HSK 2 and HSK 3), and checks to skip a unit or a lesson with familiar words.
- Mock exams: two HSK 1 mocks (40 questions), three HSK 2 mocks (60 questions), three HSK 3 mocks (70 questions: 30 listening + 30 reading + 10 free-grid / IME writing with slot-only pinyin), and one HSK 3 speaking mock (15 items with `MediaRecorder`, optional WebAudio YIN pitch analysis, model comparison, no-mic mode, and self-evaluation rubric).
- Character composition notes (好 = 女 + 子) across all 250 HSK 1–3 handwriting glyphs.

**Practice** (words and their reviews only)
- FSRS spaced repetition (`ts-fsrs`) with five card types: meaning, pinyin, characters, listening and writing from memory.
- Quiz, typed (pinyin with tone numbers or marks, meanings with typo tolerance) or classic self-graded mode.
- **Mastery percent per word**: the FSRS-predicted chance of recalling the word today, so it drops when you stop reviewing. A word counts as **mastered** after correct recall on 3 different days since its last miss, or once FSRS stability reaches 21 days. Several correct answers on the same day count once. Lesson answers are first exposure and don't count as recall days.
- **Review my weakest** starts a session with the lowest-percent words, skipping mastered ones.
- Every word opens a word page with a character-by-character breakdown, its mastery, and warnings about look-alike characters.
- Adjustable target retention, new cards per day and session size. The Practice tab shows how many words are due.

**Grammar**
- **Fundamentals**: page-turning visual study sheets (swipe, arrow keys, or `?page=N` links), adapted from a mnemonic study plan and fact-checked. Every example reads aloud when tapped.
  - Pronunciation: 2.1 tones, tone changes and the 6 simple vowels; 2.2 pinyin initials and finals. Also the pinyin and tones trainer (initials, finals, tone pairs, 一/不/3+3 tone changes, dictation).
  - Characters: 1.1 and 1.2 radicals with their picture origins; 5.1 the 7 stroke order rules with animated stroke order, and the 8 movements of 永; 4.1–4.3 twin characters (look-alikes told apart by one stroke).
- **By HSK level (1, 2, 3)**, in three parts:
  - Review sheets for the level: 3.1 sentence structures and 6.1 measure words under HSK 1, 3.2 comparisons, connectors, 把, 被 and 是…的 under HSK 3.
  - Topic hubs with practice.
  - **All 244 official grammar points**, grouped by syllabus chapter and searchable. The selected level is kept in the URL (`?level=2`).
- 18 hard points link to a curated YouTube explanation (mostly in Spanish). The link opens in a new tab and is hidden offline.

**Read**
- Graded HSK 1 (20+), HSK 2 (25), and HSK 3 (42) readings (narratives, notices, notes, emails, schedules, service dialogues) with HSK 1/2/3 level filters and comprehension checks, validated at ≥98% known words per unit placement.
- Pinyin above each word, simplified/traditional, word spacing, text size, sentence translation on tap, per-word card with strokes and "add to my review", and read-aloud with the current sentence highlighted (0.5×–1.5×).
- Situations: short real-life conversations where you pick your reply.

**Everywhere**
- Tap any hanzi to hear it. One shared playing state, so a new tap cuts the previous audio. Answer options stay silent so they don't give the answer away.
- Tapping a word in lessons, reviews or exam results opens a dictionary breakdown sheet.
- Works in portrait and landscape on phones and tablets.
- Daily goal, streak with freezes, XP and levels, with first-run explanations instead of empty zeros.
- Three daily quests tied to learning actions and 16 achievements.
- Pinyin that hides on words you have mastered (Always / Auto / Never).
- Light and dark mode, reduced motion and transparency, AA contrast, keyboard and screen reader support.
- Works offline after the first visit (production build). The service worker activates right away; stroke files are cached afterwards in the background.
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
npm run check:videos      # every curated YouTube video still exists (needs internet)
npm test                  # unit tests (node:test)
npm run lint
npm run build
npm run test:e2e          # Playwright; set E2E_PRODUCTION=1 to run against `npm start`
```

If Playwright's own Chromium is not installed, point it at a local Chrome with `CHROME_PATH=/usr/bin/google-chrome`. GitHub Actions runs the checks on every push and pull request (`check:videos` is manual, since it calls YouTube). Pushes to `main` deploy to Vercel.

## Project structure

| Path | What it holds |
|---|---|
| `app/` | `/` landing; the app under `/app`: learn, unit, lesson, test, placement, practice, word, grammar (home, hubs and points), guides (study sheets), pinyin, read, situations, me, login, onboarding (old paths redirect, e.g. `/app/guides` → `/app/grammar`) |
| `components/` | Player (lessons), Reader, GuideBook (study sheets), GrammarPoint, StrokePad / StrokeReplay, WordLookupSheet, TwinWarnings, Sheet, Shell (navigation) and UI primitives |
| `lib/` | Pure logic with tests: lesson assembly, FSRS scheduling and queue, mastery, progress rules and migrations, answer checking, placement, readings, grammar, guides, springs, i18n |
| `content/` | Curriculum, words, sentences, radicals, character notes, readings, grammar points and hubs (`content/grammar/`), curated videos (`content/grammar/videos.json`), study sheets (`content/guides/`) |
| `public/strokes/` | Offline stroke-order data, one JSON per character, refreshed by `node scripts/fetch-strokes.mjs` |
| `scripts/` | Content authoring, validators, coverage, stroke fetching and the video link check |
| `docs/` | [Design system](docs/design-system.md), [decisions](docs/decisions.md), [coverage](docs/coverage.md), [research and roadmap](docs/research-and-roadmap.md) |
| `tests/e2e/` | Playwright flows: onboarding, lesson pass, placement, reader, grammar tab, guides, mastery, export/import, offline |

All interface text lives in `lib/i18n.tsx` (`es` uses neutral Latin American Spanish with *tú*).

## Content review

See the [native speaker review queue](docs/review-queue.md) for content awaiting review and the [coverage report](docs/coverage.md) for progress against the 2025 syllabus.

## License

Code and original content: [MIT](LICENSE).

Stroke-order data in `public/strokes/` comes from [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) (Make Me a Hanzi) and keeps its own license, the Arphic Public License ([public/strokes/ARPHICPL.TXT](public/strokes/ARPHICPL.TXT)).

The curated videos are links to their creators' YouTube channels; nothing is re-hosted.
