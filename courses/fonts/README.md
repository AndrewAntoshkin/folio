# Course page fonts

Self-hosted subsets, one file per family, used only by courses/*. Built with fontTools from the Google Fonts sources (google/fonts, ofl/inter and ofl/geistmono), keeping the variable axes and Latin, Latin-1, general punctuation, ₽ and the whole Cyrillic block U+0400–04FF that each font has.

| File | Family | Axes | Cyrillic coverage (cmap) |
|---|---|---|---|
| Inter-Variable-latin-cyrillic.woff2 | Inter 4 | opsz 14–32, wght 100–900 | U+0400–045F 96/96; U+0400–04FF 248/256 (missing only historic U+047A–047F, U+049E–049F) |
| GeistMono-Variable-latin-cyrillic.woff2 | Geist Mono | wght 100–900 | U+0400–045F 96/96 (all Russian, Ukrainian, Belarusian, Serbian, Bulgarian letters); U+0400–04FF 134/256 (no historic or non-Slavic extended letters) |

Licenses: SIL Open Font License 1.1 (OFL-Inter.txt, OFL-GeistMono.txt).
