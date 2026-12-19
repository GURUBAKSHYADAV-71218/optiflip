import type { Matrix3 } from './colorMatrices';

/**
 * A small, transparent receptor-catch model used by the Animal Vision Lab.
 *
 * What it does:
 *  1. Draws each photoreceptor's relative spectral sensitivity from its peak (lambda-max) with the
 *     Govardovskii et al. (2000) template for A1 visual pigments (alpha + beta bands).
 *  2. Treats the three display primaries as narrow Gaussian emitters (see DISPLAY_PRIMARIES).
 *  3. Computes how strongly each receptor class would respond to every display primary, normalised
 *     so that white gives every receptor the same response (a von Kries-style neutral).
 *  4. For two receptor classes, renders each pixel as the colour in a blue-yellow plane
 *     (spanned by white and pure blue) that would give the same two responses. This is a
 *     Brettel-style projection of a dichromat onto the display.
 *
 * What it does NOT do (and the interface says so): model oil droplets, ocular-media filtering,
 * rods, receptor noise, acuity, motion, polarisation, or ultraviolet (a screen emits none).
 * The output is a documented visual aid, not a reconstruction of subjective experience.
 */

/** Wavelength grid in nm. */
export const WAVELENGTHS: readonly number[] = Array.from({ length: 81 }, (_, i) => 380 + i * 5);

/**
 * Assumed display emission, as Gaussian peaks. These are typical-LCD assumptions, not a measurement of
 * any particular screen. Real displays differ, which changes the numbers (not the overall pattern).
 */
export const DISPLAY_PRIMARIES = [
  { name: 'red', peakNm: 610, sigmaNm: 14 },
  { name: 'green', peakNm: 540, sigmaNm: 18 },
  { name: 'blue', peakNm: 450, sigmaNm: 12 },
] as const;

/**
 * Govardovskii et al. (2000), "In search of the visual pigment template", Visual Neuroscience 17:509-528.
 * A1-pigment alpha band plus beta band. Constants as restated in Stavenga (2010).
 * Returns relative sensitivity (peak close to 1) at `lambdaNm` for a pigment with peak `peakNm`.
 */
export function govardovskiiA1(lambdaNm: number, peakNm: number): number {
  const x = peakNm / lambdaNm;
  const a = 0.8795 + 0.0459 * Math.exp(-((peakNm - 300) ** 2) / 11940);
  const alpha = 1 / (Math.exp(69.7 * (a - x)) + Math.exp(28 * (0.922 - x)) + Math.exp(-14.9 * (1.104 - x)) + 0.674);
  const betaPeak = 189 + 0.315 * peakNm;
  const betaWidth = -40.5 + 0.195 * peakNm;
  const beta = 0.26 * Math.exp(-(((lambdaNm - betaPeak) / betaWidth) ** 2));
  return alpha + beta;
}

/** Sensitivity curve sampled on WAVELENGTHS. */
export function sensitivityCurve(peakNm: number): number[] {
  return WAVELENGTHS.map((lambda) => govardovskiiA1(lambda, peakNm));
}

function primaryPower(index: number, lambdaNm: number): number {
  const { peakNm, sigmaNm } = DISPLAY_PRIMARIES[index];
  return Math.exp(-(((lambdaNm - peakNm) / sigmaNm) ** 2) / 2);
}

/**
 * Relative response of one receptor class to each display primary (red, green, blue),
 * normalised so the three values sum to 1 (white gives a response of 1 for every receptor).
 */
export function receptorResponse(peakNm: number): [number, number, number] {
  const sums: [number, number, number] = [0, 0, 0];
  for (const lambda of WAVELENGTHS) {
    const s = govardovskiiA1(lambda, peakNm);
    for (let i = 0; i < 3; i++) sums[i] += s * primaryPower(i, lambda);
  }
  const total = sums[0] + sums[1] + sums[2];
  return [sums[0] / total, sums[1] / total, sums[2] / total];
}

/** Receptor responses (0 to about 1) for a LINEAR rgb colour. */
export function catchForLinearRgb(peaksNm: readonly number[], rgb: readonly [number, number, number]): number[] {
  return peaksNm.map((peak) => {
    const r = receptorResponse(peak);
    return r[0] * rgb[0] + r[1] * rgb[1] + r[2] * rgb[2];
  });
}

/**
 * Linear-RGB matrix that shows what a two-cone animal can tell apart, as described above.
 * Needs exactly two receptor peaks in the visible range; returns null if they cannot be separated.
 */
export function dichromatMatrix(shortPeakNm: number, longPeakNm: number): Matrix3 | null {
  const s = receptorResponse(shortPeakNm);
  const l = receptorResponse(longPeakNm);
  const denom = s[2] - l[2];
  if (Math.abs(denom) < 1e-6) return null;
  const row0: number[] = [];
  const row2: number[] = [];
  for (let c = 0; c < 3; c++) {
    const beta = (s[c] - l[c]) / denom;
    const alpha = l[c] - beta * l[2];
    row0.push(alpha);
    row2.push(alpha + beta);
  }
  return [...row0, ...row0, ...row2];
}

/** Matrix for an animal given its modelled peaks (sorted internally). Only the two-receptor case is supported. */
export function animalMatrix(peaksNm: readonly number[]): Matrix3 | null {
  if (peaksNm.length !== 2) return null;
  const [short, long] = [...peaksNm].sort((a, b) => a - b);
  return dichromatMatrix(short, long);
}
