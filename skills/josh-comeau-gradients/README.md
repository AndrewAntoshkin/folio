# Make Beautiful Gradients (Josh W. Comeau)

- Link: https://www.joshwcomeau.com/css/make-beautiful-gradients/
- Author: Josh W. Comeau
- License: all rights reserved (no open licence), so the article text is not copied here. Below is our own summary.

## Summary in our words

- A gradient between two saturated colours computed in sRGB passes through a greyish, washed-out middle (Erik Kennedy calls it the "gray dead zone"), because each RGB channel is averaged separately.
- Interpolating in a hue-based space keeps saturation through the middle. HSL avoids the grey but can look too bright because it ignores perception; perceptual spaces (LCH / OKLCH) give even brightness.
- Modern CSS can do this directly: `linear-gradient(to right in oklch, …)`. Keep a plain sRGB gradient before it as a fallback for old browsers.
- For full control or old browsers, add intermediate colour stops by hand (sampled from a perceptual space), so the browser blends short distances.

## What we used on the course landing pages

- All holographic surfaces use `in oklch` / `in oklab` interpolation with an sRGB fallback.
- Hue stops are spaced so neighbours are close (violet → blue → cyan → mint → pink), avoiding grey midpoints on the dark background.
- Gradients appear only in the hero glow, on the early-bird card and as a thin border on the featured price card.
