# Memorisely course page: style notes

Reference page: https://www.memorisely.com/online-ai-design-bootcamps/ai-coding-bootcamp
Captured 2026-12-17 with headless Chrome at 1440×900 and 390×844. Values below were read from computed styles and written up in our own words. No Memorisely HTML, CSS, copy, images or font files are stored in this repo; the screenshots in `screens/` are reference captures for internal design review only.

The original is a **light** theme. Our course landings translate the same system into a dark theme; the mapping is at the end.

## Overall feel

- A quiet, editorial product page: near-white paper, near-black text, almost no colour except in code syntax and small status pills.
- The page sits inside a framed column: `main` is max 1280px wide with a 1px hairline on the left and right edges, so the whole page reads like a sheet with visible margins. Horizontal hairlines split sections. The hairlines are the main structural device; shadows are rare and very soft.
- The product (code, UI fragments) is the hero image. There are no stock photos in the first screen.

## Colour (light original)

| Role | Value |
|---|---|
| Page background | #FDFDFC (warm off-white) |
| Card / raised surface | #FFFFFF |
| Subtle fill (secondary buttons, hover rows) | ≈ #F5F5F5 |
| Hairline / borders | #ECECE6 (warm grey), also black at 6–8% alpha |
| Primary text | ≈ #070707 |
| Secondary text | #62625E |
| Tertiary text | #404040 (nav links) |
| Primary button | ≈ #141414 fill, ≈ #FAFAFA text |
| Syntax / tag green | #2F7A3E on #E9F7EC with #BFE5C6 border |
| Syntax violet | #5B3FA8; accents #7C3AED, #8B5CF6; tints #F1ECFB, #F5F3FF, #DDD6FE, #D4C6F2 |
| Syntax blue | #2F6FAB on #E8F2FA with #B8D4EC border |
| Syntax orange | #A35A14 |
| Syntax magenta | #A21CAF |

Gradients are barely there: soft off-white fades at the edges of the hero mosaic (white at 90% → 45% → transparent) and a near-flat paper gradient on thumbnails (#FAFAF9 → #F3F1ED, interpolated in oklab). One brand gradient on a dark card: #2A2A2A → #000.

## Type

- Families: **Inter** (variable, 100–900) for everything; **Geist Mono** (variable) for code, tags and small technical labels; a decorative display face (Francisco Serial) used sparingly elsewhere on the site.
- No uppercase eyebrows. Hierarchy comes from size and weight 500, with negative tracking on large sizes.

| Role | Size / line-height | Weight | Tracking |
|---|---|---|---|
| H1 (hero title) | 56 / 60.5px | 500 | -2.52px (≈ -0.045em) |
| H2 lead statement | 24 / 31.2px | 500 | -0.6px |
| H2 section title | 20 / 30px | 500 | -0.5px |
| H3 card / module title | 14–15 / 21–22.5px | 500 | -0.28px or 0 |
| Body | 16 / 24px (page), 13 / 19.5–20px (sections) | 400 | 0 |
| Buttons, nav | 13 / 19.5px | 500 (nav 400) | 0 |
| Code in hero cards | Geist Mono 7.5–8 / 11–14px (the mosaic is drawn small on purpose) | 400 | 0 |
| Prices | large old price struck through, current price next to it, an "early bird" pill | 500 | tight |

## Spacing and layout

- Content column 1280px, inner padding 32px left/right; hero section padding 64px top/bottom.
- Lower sections step up their vertical padding as the page ends: 64 → 96 → 128 → 112px.
- Section header pattern: H2 (20px) plus one short grey sentence under it, left aligned, max ≈ 560px wide.
- Hero: two columns. Left: title, one-line subtitle, two pill buttons, bottom-aligned. Right: a rounded panel (14px radius, 1px hairline, off-white fill) containing a collage of small code/UI cards with file names in their headers, a date pill and a "live" pill, fading out at the edges.
- Second section: two columns. Left: outcome statement and a short list of format items with small icons. Right: a sticky enrolment card (photo, price, primary button, what's included, access).
- Curriculum: rows in a list, each row = number, small tool icon, title, tool name on the right, chevron. Rows are white cards with a hairline border and 14px radius, about 40px tall, 8px apart. Weeks are grouped with a header row and a small grey pill on the right.
- FAQ: full-width rows separated by hairlines, question left, chevron right.

## Radii

- Pills and buttons: fully rounded (9999px).
- Cards and panels: 14px (most common after pills).
- Small tags and code tokens: 3–6px.
- Large feature panels: 18px.

## Buttons and borders

- Primary: 40px tall, 20px side padding, pill, near-black fill, near-white 13px/500 text, no border, no visible shadow.
- Secondary: same size, light grey fill (#F5F5F5) with 1px #ECECE6 border, dark text.
- Nav item: 13px, 4px × 10px padding, pill; the active one gets black at 6% alpha.
- Borders are always 1px. The page frame, section dividers and card outlines all use the same warm hairline colour.

## Code visuals

- Each snippet is a small card: header with the file name (e.g. `app/layout.tsx`) in 9px Inter 500, body in Geist Mono, 8–12px padding, 1px hairline, 8–14px radius, white fill.
- Syntax is coloured with muted, ink-like hues (violet keywords, green strings/classes, blue tags, orange numbers) instead of neon.
- Class names are shown as small chips (Geist Mono 7px, 1px × 4px padding, 4px radius), green-tinted for utility classes and white for neutral tokens.
- Cards overlap in a loose grid with UI fragments between them (toggle rows, a checklist, a date picker), so the code reads as part of a product being built.

## Translation to our dark theme (what the course pages use)

| Memorisely light | Course pages dark |
|---|---|
| #FDFDFC paper | #0A0A0F ink-violet black |
| #FFFFFF cards | #12121A / #16161F raised surfaces |
| #ECECE6 hairline | rgba(255,255,255,0.08) hairline, 0.14 on hover |
| #070707 text | #F4F3F8 text |
| #62625E secondary | #A3A1B3 secondary (≥ 4.5:1 on #0A0A0F) |
| #141414 primary button | #F4F3F8 pill button with dark text |
| #F5F5F5 secondary button | rgba(255,255,255,0.06) fill + hairline |
| Muted ink syntax | brighter pastel syntax tuned for dark: violet #B9A6FF, mint #7EE0B5, blue #8CC8FF, amber #F5C07A, pink #F59CD0 |
| No gradient | holographic oklch gradient only in the hero glow, the early-bird card and the featured price-card border |
