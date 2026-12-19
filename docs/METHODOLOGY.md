# Methodology

Model data version: see `src/data/modelVersion.ts` (currently 2.0.0). Every statement below is checked against the code named beside it.

## 1. Human colour vision (`src/utils/colorMatrices.ts`, `imageProcessor.ts`)
1. Each pixel's sRGB channels are converted to linear light with the standard sRGB transfer function (lookup table).
2. The linear vector is multiplied by a 3×3 matrix.
3. Results are clamped to 0–1 and converted back to sRGB (lookup table).
- **Matrices:** Machado, Oliveira & Fernandes (2009) severity tables for protan, deutan and tritan types, at severities 0.0 to 1.0 in steps of 0.1. Intermediate severities use linear interpolation between neighbouring tables. The values are from the authors' published supplementary data.
- **Anomalous types** (protanomaly, deuteranomaly, tritanomaly) use the slider as severity. **Dichromacy types** (protanopia, deuteranopia, tritanopia) are the severity-1.0 matrices; their slider blends the result with the original image.
- **Achromatopsia:** relative luminance with Rec. 709 weights (0.2126, 0.7152, 0.0722) copied to all channels. This is an approximation of the luminance a monochromat would perceive, not a measured model; the slider blends with the original.
- **Not offered:** Blue Cone Monochromacy, because no documented transform was found.
- **Assumptions:** sRGB input and output, typical display. Camera auto-exposure and white balance, display calibration and individual variation are not modelled.

## 2. Animal vision (`src/utils/visionModel.ts`, `src/data/animals.ts`)
- **Receptor sensitivity:** Govardovskii et al. (2000) A1 template (alpha and beta bands) drawn at each cited peak wavelength. The template constants were taken from a secondary source (Stavenga 2010) and cross-checked; they were not re-read from the original paper.
- **Screen primaries (assumption, not measured):** Gaussians centred at 610, 540 and 450 nm with widths 14, 18 and 12 nm. Each receptor's response to a primary is normalised so a white screen gives every receptor a response of 1.
- **Two-receptor preview (dog, horse; indicative for cat and honeybee):** the three display channels are projected onto the plane spanned by white and the colour the receptors can still separate, giving a rank-2 3×3 matrix applied like the human matrices. Only exactly two visible peaks are supported.
- **Not shown:** ultraviolet, polarisation, brightness sensitivity, acuity, motion, oil droplets, neural processing. A three-primary screen cannot show more than three receptor classes.
- **Evidence tiers:** A = every receptor peak is sourced; B = partial, behavioural or category-level data; C = profile only. Tier C entries have no preview. Tiger and bumblebee entries name a closest-relative proxy and say so.
- **Unconfirmed:** the cat values come from behavioural, not pigment, measurements. The Stavenga 2010 citation lacks volume and page numbers.

## 3. Colour tools (`colorMath.ts`, `accessibility.ts`, `contrast.ts`, `extractPalette.ts`, `brandPalette.ts`)
- **Contrast ratio:** WCAG 2.x. Relative luminance L = 0.2126 R + 0.7152 G + 0.0722 B on linearised channels; ratio = (L lighter + 0.05) ÷ (L darker + 0.05); shown to two decimals, rounded down. Thresholds for normal text are 4.5:1 (AA) and 7:1 (AAA); large text and interface parts, 3:1 (AA).
- **Colour difference:** CIE76 ΔE (straight-line distance in CIELAB, D65). It is simple and not the most accurate formula.
- **"May be hard to tell apart" flag:** a pair is flagged when its simulated ΔE76 is below 10, or when a pair that was clearly different keeps 30% or less of its original ΔE. These two numbers are rules of thumb chosen for this tool, not a published standard.
- **Contrast fix:** a search over lightness (HSL), first foreground then background, for the smallest change that reaches the target ratio.
- **Palette extraction:** median cut with an Otsu-style split on a copy downscaled to 240 px wide.
- **Palette variations:** hue rotation in HSL: complementary 180°, analogous ±30°, triadic 120° and 240°, split-complementary 150° and 210°; tints and shades change lightness.

## 4. Vision Quest (`src/utils/quest*.ts`)
Round answers are computed by the same functions as the tools (ΔE rule, WCAG ratio) or checked against the app's own data. Tests verify each round has exactly one correct answer.

## 5. Performance Lab (`src/components/perf/perfLogic.ts`)
On click, a synthetic frame of pseudo-random pixels is processed with the same transform, after a warm-up, for several iterations at three resolutions. It reports milliseconds per frame and 1000 ÷ ms as an upper bound on frames per second for the transform alone. Camera capture and drawing are not included.

## 6. Validation status
Unit tests compare severity-1.0 matrix rows with the published values and check known answers for contrast, palettes and quests. These tests have so far run only in a stand-in test runner, not the real Vitest. No expert review of the animal data has been done.
