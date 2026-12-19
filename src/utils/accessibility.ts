import { MODES, type SimulationMode } from '../types/simulation';
import { contrastRatio, deltaE76, hexToRgb, rgbToHex, type Rgb } from './colorMath';
import { simulateRgb } from './imageProcessor';

/**
 * Heuristics for flagging pairs that "may be hard to tell apart". Neither is a
 * standard, and neither replaces testing with real users:
 *  - the simulated CIE76 difference is below SIMILARITY_DELTA_E, or
 *  - a pair that started out distinguishable keeps at most KEPT_FRACTION of its
 *    original difference after simulation.
 */
export const SIMILARITY_DELTA_E = 10;
export const KEPT_FRACTION = 0.3;

export function isConfusable(originalDelta: number, simulatedDelta: number): boolean {
  if (simulatedDelta < SIMILARITY_DELTA_E) return true;
  return originalDelta >= SIMILARITY_DELTA_E && simulatedDelta <= originalDelta * KEPT_FRACTION;
}

export function defaultStrength(mode: SimulationMode): number {
  return (MODES.find((m) => m.id === mode)?.defaultValue ?? 100) / 100;
}

/** Simulates a hex color, returning a hex color. */
export function simulateHex(hex: string, mode: SimulationMode, strength = defaultStrength(mode)): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  return rgbToHex(simulateRgb(rgb, mode, strength));
}

export interface PairResult {
  mode: SimulationMode;
  fg: string;
  bg: string;
  ratio: number;
  deltaE: number;
  /** True when the pair was distinguishable originally but is flagged as confusable after simulation. */
  newlyConfusable: boolean;
}

/** Evaluates a foreground/background pair under each requested mode. */
export function analyzePair(fgHex: string, bgHex: string, modes: readonly SimulationMode[]): PairResult[] {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return [];
  const originalDelta = deltaE76(fg, bg);
  return modes.map((mode) => {
    const sf = simulateRgb(fg, mode, defaultStrength(mode));
    const sb = simulateRgb(bg, mode, defaultStrength(mode));
    const delta = deltaE76(sf, sb);
    return {
      mode,
      fg: rgbToHex(sf),
      bg: rgbToHex(sb),
      ratio: contrastRatio(sf, sb),
      deltaE: delta,
      newlyConfusable: originalDelta >= SIMILARITY_DELTA_E && isConfusable(originalDelta, delta),
    };
  });
}

export interface SimilarPair {
  a: number;
  b: number;
  deltaE: number;
  /** True when the pair was distinguishable in the original palette. */
  newlyConfusable: boolean;
}

/** Finds color pairs in a palette that fall under the similarity threshold after simulation. */
export function findSimilarPairs(originals: readonly Rgb[], simulated: readonly Rgb[]): SimilarPair[] {
  const pairs: SimilarPair[] = [];
  for (let a = 0; a < simulated.length; a++) {
    for (let b = a + 1; b < simulated.length; b++) {
      const delta = deltaE76(simulated[a], simulated[b]);
      const original = deltaE76(originals[a], originals[b]);
      if (isConfusable(original, delta)) {
        pairs.push({ a, b, deltaE: delta, newlyConfusable: original >= SIMILARITY_DELTA_E });
      }
    }
  }
  return pairs.sort((x, y) => x.deltaE - y.deltaE);
}

/** Rule-based, practical suggestions. Contrast compliance and color-vision distinguishability are separate. */
export function buildSuggestions(ratio: number, results: readonly PairResult[]): string[] {
  const suggestions: string[] = [];
  if (ratio < 4.5) {
    suggestions.push('Increase the lightness difference between the two colors. Contrast depends on lightness, not hue.');
  }
  if (ratio < 3) {
    suggestions.push('Below 3:1 this pair fails every WCAG text and UI threshold. Choose a darker or lighter color.');
  }
  const confusable = results.filter((r) => r.newlyConfusable);
  if (confusable.length > 0) {
    const names = confusable.map((r) => MODES.find((m) => m.id === r.mode)?.label ?? r.mode).join(', ');
    suggestions.push(`These colors become much closer under: ${names}. Add a label, icon, pattern or outline so meaning does not depend on hue.`);
  }
  suggestions.push('Do not rely on color alone to convey information. Pair color with text, shape or position.');
  suggestions.push('Try the Okabe–Ito palette in the Palette Explorer as a starting point for alternative colors.');
  return suggestions;
}
