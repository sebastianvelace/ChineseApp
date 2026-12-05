# Hanlu design system

Source of truth: `app/globals.css` (`@theme` tokens), `components/ui.tsx` (primitives) and `lib/spring.ts` (motion). This page explains the choices so new screens stay consistent.

## Principles
1. **Lacquer red means you can act.** Buttons, selection, focus and audio share the red family.
2. **Colour follows meaning.** Antique gold marks progress and streaks. Green marks correct work, burgundy marks mistakes, bright gold marks rewards, and cinnabar marks seals.
3. **Chinese first.** Characters are the largest thing on study screens.
4. **Every screen answers: what is this, what do I do, how do I leave.**
5. **Fast and calm.** Press feedback on pointer-down, springs without overshoot, reduced-motion support.

## Colour tokens

The same tokens drive the public site and the study app. Use Tailwind token names such as `bg-surface`, `bg-button`, and `text-muted`. Read the CSS variable at runtime when a library requires a concrete colour, as in `StrokePad`.

| Token | Light | Dark | Use |
|---|---|---|---|
| `paper` | `#f3e6cc` | `#161412` | Page background |
| `paper-sunken` | `#ead7b4` | `#1d1a17` | Inset surfaces |
| `surface` | `#fff5e1` | `#25211d` | Cards and inputs |
| `hero` | `#6e2821` | `#3a1813` | Navigation, the public site header and prominent panels |
| `ink` | `#2c1b12` | `#f3ead9` | Main text |
| `muted` | `#78533d` | `#bcae99` | Secondary text |
| `button` | `#96352b` | `#b03a2c` | Primary buttons with ivory text |
| `secondary` | `#9d352b` | `#ec9d84` | Interactive text and outlines |
| `active` | `#a84b35` | `#c0583f` | Terracotta accents for active controls |
| `success` | `#436323` | `#a9c98a` | Readable success feedback |
| `progress` | `#d9ad63` | `#d9ad63` | Antique gold fill for progress and streaks |
| `danger` | `#96263e` | `#f4a3a8` | Errors and destructive actions |
| `reward` | `#eebf69` | `#eebf69` | Brighter gold for XP and rewards |
| `primary` | `#bf4936` | `#bf4936` | Cinnabar seal outlines and the progress ring stroke |
| `track` | `#ebdab9` | `#3e3730` | Empty part of progress bars and rings |

Large surfaces use warm paper and ink. HSK chapter marks use bamboo green, antique gold and lacquer red.

Dark mode is "ink at night": near-neutral charcoal steps (paper, sunken, surface) so cards separate from the page, ivory text, and the same lacquer for actions. Paintings are not dimmed.

Theme: **light by default**, even when the device is in dark mode. Dark and System are opt-in in **Me → Appearance**. The choice is stored in `localStorage` (`hanlu-theme`; no value means light) and applied by an inline script before first paint (`lib/theme.ts`).

## Art
- The painted scenes live in `public/art/`: `hanlu-panorama.webp` (landing, full width), and one landscape per HSK level for the Learn hero (`hsk1-village`, `hsk2-wall`, `hsk3-city`, listed in `HANDSCROLL_LANDSCAPES` in `components/Handscroll.tsx`).
- Let the paintings be big: the landing panorama runs edge to edge and crops on phones instead of shrinking; the Learn hero only fades the top behind the title.
- The public site header is lacquer red with a gold rule and a horizontal dragon (`hanlu-dragon-flight.webp`, shown from 1024px up) that glides from the brand toward the links as the page scrolls and turns to face the way it moves (`components/SiteDragon.tsx`, math in `lib/glide.ts`). With reduced motion it stays still in the middle.

## Typography
- Latin: **Nunito** (`--font-nunito`), friendly and legible at small sizes.
- Display: **Georgia** for Latin headings. **Noto Serif SC** for large characters and the reading scroll.
- Chinese interface text: **Noto Sans SC** (`--font-noto-sc`, via `next/font`), used through `font-[family-name:var(--font-hanzi)]`. Unicode-range slices load only the glyphs on screen.
- Scale: hero character 64px · card character 40–56px · list character 22–28px · h1 30px bold (tracking −0.02em, leading 1.1) · body 16–18px · caption 14px · chip 12px bold.
- Pinyin sits under the character in `muted`, one step smaller than the meaning.

## Spacing, radius, elevation
- 4px base: 8 / 12 / 16 / 20 / 24 / 32. Screens use 20px side padding.
- Radius: `--radius-card` 24px (cards), `--radius-control` 14px (buttons, inputs), pills full.
- Shadows: `shadow-card` for resting cards, `shadow-raised` for the hero card. Dark mode uses deeper, black shadows.
- Touch targets: at least 44×44px; primary buttons 48px tall.

## Components (`components/ui.tsx` and friends)
| Component | Notes |
|---|---|
| `.btn-primary` | Lacquer red, full width, 48px. One per screen. |
| `.btn-ghost` | Surface background, red text. Secondary actions. |
| `Choice` (Player) | 2px border; red when selected, green/red after checking. |
| `.tile` | Sentence-building tile, Chinese font, 44px. |
| `ProgressBar` | Antique gold for progress and brighter gold for review. Has `role="progressbar"`. |
| `GoalRing` | Daily goal and HSK rings: quiet `track`, vermilion stroke, green when full. |
| `Card`, `Chip`, `EmptyState` | Cards, small labels, first-run and empty screens. |
| `Sheet` | Bottom sheet: drag 1:1, flick to dismiss, rubber-band, symmetric enter/exit. |
| `SpeechButton`, `VoiceNotice` | Audio; dims and explains when the browser has no Chinese voice. |
| `StreakCard`, `SideRail` | Streak, goal, reviews and level; first-run copy instead of zeros. |
| `Speakable` | Makes any hanzi tappable to hear it. Not used on answer options. |
| `WordLookupSheet` | Dictionary breakdown sheet: character by character, mastery, twin warnings. |
| `GuideBook` | Study sheet as a book: scroll-snap pages, sticky page controls, dots, arrow keys, page-turn animation only with motion allowed. |
| `StrokeReplay` | Animated stroke order (hanzi-writer), with a "Watch again" button; `size` prop. |
| `HubCard` | Card link with an optional tag ("Sheet 2.1") and seal, a chevron on the right and a lock when `locked`. |
| `BackLink` | The only way back at the top of a page: a bare chevron in a 44px circle, link or button. |
| `Segmented` | The only picker for a small set of choices (HSK level, track): sunken pill, chosen segment raised, lock on locked options. |
| `Seal` | One hanzi in a square chop, used instead of emoji. `stamp` (vermilion, earned), `line` (outline), `muted` (dashed, locked). Readings take theirs from the title (`sealCharacter` in `lib/seal.ts`). |

## Layout
- Mobile first: single column, max 480px, bottom tab bar (translucent paper, red only on the current tab) with five tabs: Learn, Practice, Grammar, Read, Me.
- Portrait and landscape: on short landscape screens the bottom bar compacts to icon and label side by side.
- Study sheets use a wider column on desktop.
- `lg` (≥1024px): lacquer-red left navigation with the brand mark and active pill; content column 640px centred.
- `xl` (≥1280px): right rail with goal ring, streak, reviews due and level. Its column is reserved on every tab, so the content column never shifts between tabs.
- Below `xl` the rail's cards live in a drawer that slides in from the right (`RailDrawer`, the ☰ button on Learn).
- Practice tab shows a badge with the number of words due.

## Motion
- Press: scale 0.97 on pointer-down (80ms), spring-like release (`--ease-spring`).
- Enter: 8px rise + fade, 420ms. Feedback: 300ms.
- Sheets and drags use real springs (`lib/spring.ts`): damping 1 by default, 0.8 only after a flick.
- Celebration: one short confetti burst and a pop-in check on passing.
- `prefers-reduced-motion`: no confetti, no scaling; presses dim instead; sheets fade.

## Marks
- No emoji in the interface. Use a `Seal` with a meaningful hanzi, or a line icon from `lucide-react`.
- A finished lesson shows a green check; the 汉路 seal next to a unit title means the whole unit is done.

## Writing
- Spanish is neutral Latin American with **tú**; English is plain and friendly.
- All strings live in `lib/i18n.tsx` (`en` and `es`). No literal text in components.
- Tell people what to do ("Elige el pinyin con el tono correcto"), and on errors say why.

## Not done yet
- Mascot or illustrations (planned: one simple original character for empty states and celebrations).
- Toast component (no screen needs one yet).
