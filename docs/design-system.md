# Hanlu design system

Source of truth: `app/globals.css` (`@theme` tokens), `components/ui.tsx` (primitives) and `lib/spring.ts` (motion). This page explains the choices so new screens stay consistent.

## Principles
1. **Blue means "you can act".** Buttons, selection, focus rings, audio, progress. Nothing else is blue.
2. **Red only for mistakes.** Vermilion is a warm brand accent (streak, brand mark), never a progress or error colour.
3. **Chinese first.** Characters are the largest thing on any study screen.
4. **Every screen answers: what is this, what do I do, how do I leave.**
5. **Fast and calm.** Press feedback on pointer-down, springs without overshoot, no motion that blocks input.

## Colour tokens
Use the Tailwind names (`bg-surface`, `text-muted`…). Never hardcode hex in components; if a library needs a concrete colour, read the CSS variable at runtime (see `components/StrokePad.tsx`).

| Token | Light | Dark | Use |
|---|---|---|---|
| `paper` | `#f7f3ec` | `#161311` | Page background |
| `paper-sunken` | `#f3efe8` | `#1c1916` | Inset areas, neutral chips |
| `surface` | `#ffffff` | `#221e1b` | Cards, choices, inputs |
| `hero` | `#1c1917` | `#2a2521` | The dark "Today" card; white text on top |
| `ink` | `#1c1917` | `#f2ece3` | Body text |
| `muted` | `#57534e` | `#b4aa9f` | Secondary text (AA on paper and surface) |
| `line` / `line-strong` | `#e7e0d6` / `#d6d3d1` | `#38322d` / `#4a433c` | Borders, tracks, dividers |
| `secondary` | `#2f54d1` | `#8da4f7` | Royal blue: interactive and progress |
| `secondary-strong` | `#2443b3` | `#b5c4fa` | Hover, text on `secondary-soft` |
| `secondary-soft` | `#e8edfc` | `#1f2a4d` | Selected backgrounds, info notes |
| `on-accent` | `#ffffff` | `#0b1538` | Text on `secondary`, `primary`, `success` |
| `primary` | `#e25b45` | `#f2826d` | Vermilion: streak, brand mark |
| `success` | `#1f8a70` | `#4fc4a3` | Correct answers, goal reached |
| `danger` | `#9f1239` | `#f2879a` | Wrong answers, destructive actions |
| `gold` | `#8a5f0a` | `#e2b04f` | XP, review phase |
| `clay` | `#9f5b27` | `#e1a374` | Culture notes, warm chips |

All text pairs are checked to WCAG AA (4.5:1) on `paper` and `surface` in both themes. `prefers-contrast: more` turns translucent materials solid with an ink border.

Theme: system by default, or Light/Dark in **Me → Appearance**. The choice is stored in `localStorage` (`hanlu-theme`) and applied by an inline script before first paint (`lib/theme.ts`).

## Typography
- Latin: **Nunito** (`--font-nunito`), friendly and legible at small sizes.
- Chinese: **Noto Sans SC** (`--font-noto-sc`, via `next/font`), used through `font-[family-name:var(--font-hanzi)]`. Unicode-range slices load only the glyphs on screen.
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
| `.btn-primary` | Blue, full width, 48px. One per screen. |
| `.btn-ghost` | Surface background, blue text. Secondary actions. |
| `Choice` (Player) | 2px border; blue when selected, green/red after checking. |
| `.tile` | Sentence-building tile, Chinese font, 44px. |
| `ProgressBar` | Blue; gold only for the review phase. Has `role="progressbar"`. |
| `GoalRing` | Daily XP goal; turns green when reached. |
| `Card`, `Chip`, `EmptyState` | Cards, small labels, first-run and empty screens. |
| `Sheet` | Bottom sheet: drag 1:1, flick to dismiss, rubber-band, symmetric enter/exit. |
| `SpeechButton`, `VoiceNotice` | Audio; dims and explains when the browser has no Chinese voice. |
| `StreakCard`, `SideRail` | Streak, goal, reviews and level; first-run copy instead of zeros. |
| `Speakable` | Makes any hanzi tappable to hear it. Not used on answer options. |
| `WordLookupSheet` | Dictionary breakdown sheet: character by character, mastery, twin warnings. |
| `GuideBook` | Study sheet as a book: scroll-snap pages, sticky page controls, dots, arrow keys, page-turn animation only with motion allowed. |
| `StrokeReplay` | Animated stroke order (hanzi-writer), with a "Watch again" button; `size` prop. |
| `HubCard` | Card link with an optional tag ("Sheet 2.1"), used on the Grammar home. |

## Layout
- Mobile first: single column, max 480px, bottom tab bar (translucent material) with five tabs: Learn, Practice, Grammar, Read, Me.
- Portrait and landscape: on short landscape screens the bottom bar compacts to icon and label side by side.
- Study sheets use a wider column on desktop.
- `lg` (≥1024px): left navigation with the brand mark and active pill; content column 640px centred.
- `xl` (≥1280px): right rail with goal ring, streak, reviews due and level.
- Practice tab shows a badge with the number of words due.

## Motion
- Press: scale 0.97 on pointer-down (80ms), spring-like release (`--ease-spring`).
- Enter: 8px rise + fade, 420ms. Feedback: 300ms.
- Sheets and drags use real springs (`lib/spring.ts`): damping 1 by default, 0.8 only after a flick.
- Celebration: one short confetti burst and a pop-in check on passing.
- `prefers-reduced-motion`: no confetti, no scaling; presses dim instead; sheets fade.

## Writing
- Spanish is neutral Latin American with **tú**; English is plain and friendly.
- All strings live in `lib/i18n.tsx` (`en` and `es`). No literal text in components.
- Tell people what to do ("Elige el pinyin con el tono correcto"), and on errors say why.

## Not done yet
- Mascot or illustrations (planned: one simple original character for empty states and celebrations).
- Toast component (no screen needs one yet).
