# Decisions

Choices made where the plan left room. Newest phase first.

## Phase 1 (multilevel content)

- **Identity.** Lexicon IDs use the simplified spelling and numbered dictionary pinyin at creation. IDs are stable even if spelling or pronunciation is corrected later. Existing word and support IDs are aliases. Lesson, unit, reading, dialogue, sentence, and XP event IDs are kept because published URLs and saved progress use them.
- **Progress.** v3 resolves seen and review item IDs and FSRS keys at import, local load and cloud merge. If two aliases identify the same card, the most recently reviewed schedule wins. The v2 fixture comes from the original serializer at `9336b0e` with controlled data. The Supabase column still accepts existing v2 rows. Old clients need to reload before using v3 data. The service worker cache version forces cached course assets to refresh.
- **Catalog.** The lexicon stores words and support items together. A word's first teaching lesson per track is derived from the curriculum. Track metadata orders level files. Existing grammar hubs keep their public IDs and remain navigable. The syllabus point registry has one row per printed bullet, with IDs made from the section number and one-based bullet position. Teaching coverage requires evidence at the individual point.
- **Reference sources.** The CLEC November 2025 syllabus governs the new levels. The legacy HSK 2.0 and GF0025-2021 snapshots are separate reference tags. Each transcription keeps its upstream license notice.

## Phase 0 (bugs)

- **Retries (B2).** A missed graded question comes back 3 turns later (`RETRY_GAP`), until it is right once. After 3 retries it stops coming back (`MAX_RETRIES`), so a stroke the learner keeps giving up on cannot loop forever. The retry repeats the same exercise; switching format (meaning → pinyin) needs new options and waits for Phase 6.
- **Progress bar (B2).** The bar counts distinct graded exercises answered right at least once. On a retried question the counter shows fixed misses out of all misses so far. The score is still first-try only, and the 80% pass mark is unchanged.
- **Stale results (B1).** The root cause was a second tap on "Show me": each tap started its own 5-second fallback, and the late one answered the next question. Now each stroke pad reports one result, its timer is cleared on unmount, and the player ignores results for any turn but the current one.
- **Plurals (B3).** A message key may have a `key#one` form, picked by `Intl.PluralRules` when `count` is 1. Strings that read right for any count are listed in `lib/i18n-plural.test.ts`.
- **Accepted answers (B4).** For now only time-word order variants (今天我… / 我今天…) are listed, generated for sentences that start with a time word and a pronoun. They are marked `review: "pending"`. A build distractor may not be a tile of the sentence nor appear inside an accepted answer. A look-alike inside a tile (你 next to 你们) is allowed on purpose.
- **你喝水吗 (B4).** The translation became "¿Tomas agua?" / "Do you drink water?" instead of adding 想, because 想 is not taught yet at that lesson.
- **Known words (B5).** Support words used in a lesson or a unit dialogue before they were taught are now taught in that lesson (`supportTargetIds`): 学, 也, 你们, 他们, 两, 好吃, 见, 日, 国, 下面, 吧, 开车. Phase 2 will promote the HSK 2025 ones to full words.
- **Readings (B5).** Each reading sits after the first unit of each track where all of its words are known. Día a día loses read-name, read-dates, read-shop and read-beijing, because that track never teaches their words. read-family moves from unit 5 to unit 11 of the HSK track. read-dates says 星期日 (as taught), and read-beijing says 吃中国菜 instead of the untaught 吃饭.
- **Names.** `content/names.json` lists proper names exempt from the known-words check (李明, 王兰, 李, 王).
- **First lessons (B5).** Build distractors come only from known words, so the very first lessons may get fewer than two.
- **Daily goal (B6).** Every view reads `dailyGoalProgress(state, today)` with the provider's single `today`. The goal quest shows the uncapped value (14/10), like the ring.
- **XP (B7).** The table lives in `lib/xp.ts`. A same-day replay earns half (at least 1), and a replay on another day earns full XP. The first completion keeps the old event id (`lesson:<id>`); later ones get `<kind>-replay:<id>:<timestamp>`. Saved events are never rewritten. Teacher talks earn 5, which the plan did not set. Re-reading a reading also earns XP now, by the same rule.
- **No Chinese voice (B10).** In lessons, a "which tone do you hear?" question is dropped without grading. In practice, a listen card shows the marked pinyin to read instead. The notice that was already there stays.
