import { hexToRgb, normalizeHex, rgbToHex } from './colorMath';
import { hslToRgb, rgbToHsl } from './colorSpaces';

/** Pulls valid hex colors out of pasted text (split on spaces, commas, semicolons, newlines). Duplicates are dropped. */
export function parseHexList(text: string, max = Number.POSITIVE_INFINITY): { colors: string[]; rejected: string[] } {
  const colors: string[] = [];
  const rejected: string[] = [];
  for (const token of text.split(/[\s,;]+/)) {
    if (!token) continue;
    const hex = normalizeHex(token);
    if (!hex) rejected.push(token);
    else if (!colors.includes(hex)) colors.push(hex);
  }
  return { colors: colors.slice(0, max), rejected };
}

/** Adds colors to a list without duplicates and without exceeding `max`. Reports how many were skipped for lack of room. */
export function mergeColors(existing: readonly string[], incoming: readonly string[], max: number): { colors: string[]; added: number; skipped: number } {
  const colors = [...existing];
  let added = 0;
  let skipped = 0;
  for (const raw of incoming) {
    const hex = normalizeHex(raw);
    if (!hex || colors.includes(hex)) continue;
    if (colors.length >= max) {
      skipped++;
      continue;
    }
    colors.push(hex);
    added++;
  }
  return { colors, added, skipped };
}

/** Sets HSL lightness (0-1), keeping hue and saturation. Returns null for an invalid color. */
export function withLightness(hex: string, lightness: number): string | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const [h, s] = rgbToHsl(rgb);
  return rgbToHex(hslToRgb([h, s, Math.min(1, Math.max(0, lightness))]));
}

/** Rotates the HSL hue by `degrees`. Grays are unchanged because they have no hue. */
export function rotateHue(hex: string, degrees: number): string | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const [h, s, l] = rgbToHsl(rgb);
  return rgbToHex(hslToRgb([(((h + degrees) % 360) + 360) % 360, s, l]));
}

export interface Variation {
  id: string;
  label: string;
  rule: string;
  colors: string[];
}

/** Clearly defined palette variations, all computed by rotating or stepping HSL values of the base color. */
export function paletteVariations(baseHex: string): Variation[] {
  const base = normalizeHex(baseHex);
  if (!base) return [];
  const rot = (deg: number) => rotateHue(base, deg) ?? base;
  const light = (value: number) => withLightness(base, value) ?? base;
  return [
    { id: 'complementary', label: 'Complementary', rule: 'The base color and the color 180° around the HSL hue wheel.', colors: [base, rot(180)] },
    { id: 'analogous', label: 'Analogous', rule: 'The base color and its neighbors 30° either side on the HSL hue wheel.', colors: [rot(-30), base, rot(30)] },
    { id: 'triadic', label: 'Triadic', rule: 'Three colors spaced 120° apart on the HSL hue wheel.', colors: [base, rot(120), rot(240)] },
    { id: 'split', label: 'Split-complementary', rule: 'The base color and the two colors 150° either side of it.', colors: [base, rot(150), rot(210)] },
    { id: 'tints', label: 'Tints and shades', rule: 'Five HSL lightness steps (20%, 35%, 50%, 65%, 80%) with the same hue and saturation.', colors: [0.2, 0.35, 0.5, 0.65, 0.8].map(light) },
  ];
}

/** Floors a contrast ratio to two decimals, so a displayed value never reads as passing when it does not. */
export function formatRatio(ratio: number): string {
  return (Math.floor(ratio * 100 + 1e-9) / 100).toFixed(2);
}

export type ContrastLevel = 'AAA' | 'AA' | 'Large text and UI only' | 'Fail';

/** The highest WCAG 2.x text level a ratio reaches (normal text), or the large-text/UI tier. */
export function contrastLevel(ratio: number): ContrastLevel {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'Large text and UI only';
  return 'Fail';
}

/** Short, stable id for a saved palette. */
export function makePaletteId(now = Date.now(), random = Math.random()): string {
  return `p-${now.toString(36)}-${Math.floor(random * 1296).toString(36).padStart(2, '0')}`;
}
