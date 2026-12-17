# Course page fonts

Self-hosted subsets, one file per family, used only by courses/*. Built with fontTools from the Google Fonts sources (google/fonts, ofl/inter and ofl/geistmono), keeping the variable axes and Latin, Latin-1, general punctuation, ₽ and the whole Cyrillic block U+0400–04FF that each font has.

| File | Family | Axes | Cyrillic coverage (cmap) |
|---|---|---|---|
| Inter-Variable-latin-cyrillic.woff2 | Inter 4 | opsz 14–32, wght 100–900 | U+0400–045F 96/96; U+0400–04FF 248/256 (missing only historic U+047A–047F, U+049E–049F) |
| GeistMono-Variable-latin-cyrillic.woff2 | Geist Mono | wght 100–900 | U+0400–045F 96/96 (all Russian, Ukrainian, Belarusian, Serbian, Bulgarian letters); U+0400–04FF 134/256 (no historic or non-Slavic extended letters) |

Literata and Caveat (used by courses/about only) are the Google Fonts CSS2 subsets, two files per style: `-cyrillic` (U+0400–045F and a few extras) and `-latin`, loaded by `unicode-range`.

| File | Family | Axes |
|---|---|---|
| Literata-{cyrillic,latin}.woff2, Literata-Italic-{cyrillic,latin}.woff2 | Literata | opsz 7–72, wght 400–800 |
| Caveat-{cyrillic,latin}.woff2 | Caveat | wght 500–700 |

Licenses: SIL Open Font License 1.1 (OFL-Inter.txt, OFL-GeistMono.txt, OFL-Literata.txt, OFL-Caveat.txt).
