import { contrastRatio, hexToRgb, rgbToHex, type Rgb } from './colorMath';
import { hslToRgb, rgbToHsl } from './colorSpaces';

export interface ContrastSuggestion {
  hex: string;
  ratio: number;
  /** Which color was changed. */
  changed: 'foreground' | 'background';
}

/** Moves only the lightness of `from` (hue and saturation kept) until it reaches `target` against `other`. */
function adjustLightness(from: Rgb, other: Rgb, target: number): { rgb: Rgb; ratio: number } | null {
  const [h, s, l] = rgbToHsl(from);
  let best: { rgb: Rgb; ratio: number; distance: number } | null = null;
  for (const direction of [-1, 1]) {
    for (let step = 0; step <= 200; step++) {
      const nextL = l + (direction * step) / 200;
      if (nextL < 0 || nextL > 1) break;
      const rgb = hslToRgb([h, s, nextL]);
      const ratio = contrastRatio(rgb, other);
      if (ratio >= target) {
        const distance = Math.abs(nextL - l);
        if (!best || distance < best.distance) best = { rgb, ratio, distance };
        break;
      }
    }
  }
  return best ? { rgb: best.rgb, ratio: best.ratio } : null;
}

/**
 * Suggests the smallest lightness change that makes a pair reach `target` contrast.
 * Tries changing the foreground first, then the background. Returns null for invalid input
 * or when the target is unreachable by lightness alone.
 */
export function suggestContrastFix(fgHex: string, bgHex: string, target: number): ContrastSuggestion | null {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return null;
  if (contrastRatio(fg, bg) >= target) return null;
  const fgFix = adjustLightness(fg, bg, target);
  if (fgFix) return { hex: rgbToHex(fgFix.rgb), ratio: fgFix.ratio, changed: 'foreground' };
  const bgFix = adjustLightness(bg, fg, target);
  if (bgFix) return { hex: rgbToHex(bgFix.rgb), ratio: bgFix.ratio, changed: 'background' };
  return null;
}

export interface MatrixCell {
  row: number;
  column: number;
  ratio: number;
}

/** Contrast ratio for every ordered pair of colors, row = foreground, column = background. */
export function contrastMatrix(hexes: readonly string[]): MatrixCell[] {
  const rgbs = hexes.map((hex) => hexToRgb(hex));
  const cells: MatrixCell[] = [];
  rgbs.forEach((a, row) => {
    rgbs.forEach((b, column) => {
      cells.push({ row, column, ratio: a && b ? contrastRatio(a, b) : 1 });
    });
  });
  return cells;
}
