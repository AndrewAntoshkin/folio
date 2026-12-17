# Memorisely reference: style notes (AI Design Engineering bootcamp page)

Source: https://www.memorisely.com/bootcamps/ai-design-engineering (light theme), captured at 1440 and 390 px on 2026-12-17.
These are our own measurements. No Memorisely code, copy, images or fonts are stored in this repo.
Raw captures live outside the repo, in /workspace/memorisely-raw/ai-design-engineering/ on the build box.

## Tokens
- Background #fdfdfc, text #0a0a0a, muted text #404040, muted fill #f5f5f5, border #ecece6, card #fcfcfb.
- Primary button #171717 with text #fafafa; soft shadow plus an inner top highlight.
- Green "early" pill: border #bfe5c6, fill #e9f7ec, text #2f7a3e. Live dot #e5484d.
- Code colors (light cards): text #171716, punctuation #62625e, types #2f6fab, keywords #8b5cf6, props #a35a14.
- Hero collage panel fill #eae9e4.

## Type
- Sans: Inter. Mono: Geist Mono. We self-host both with Cyrillic (courses/fonts/).
- H1 56/1.08, weight 500, -0.045em (34 px on phones).
- Section H2 20/30, weight 500, -0.025em; caption 15/1.4 muted (hidden on phones).
- Intro H2 24/1.3. Body text 13/20 to 13/24. Small labels 11-12 px.

## Layout
- Header 64 px, sticky, blurred, 1px bottom border. Content frame max 1280 px with vertical side borders.
- Breadcrumb row 16/32 px padding.
- Hero: two equal columns, 64 px gap, items aligned to bottom. Right side is a 20 px radius panel with a collage of
  five columns of small white cards (14 px radius, 7.5 px mono code), columns 2 and 4 shifted up 40 px, scale 1.3,
  fades at top and bottom, a "live" pill top left, date chips top right, an author pill bottom left.
- Ticker row with a 60 s marquee and edge mask.
- Body: content column (max 720) plus a 320 px sticky aside card, 96 px gap. Sections separated by 1px lines with 72 px margins (48 on phones).
- Rows and cards: 12-16 px radius, 1px border, almost no shadow. Buttons and inputs are full pills, 40 px tall.
- Phones: hero panel goes first, full bleed, 220 px tall; aside is replaced by a sticky bottom pill with price and button.
