export type Rgb = readonly [number, number, number];

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Normalises "#abc", "abc" or "#AABBCC" to "#AABBCC". Returns null if invalid. */
export function normalizeHex(input: string): string | null {
  const match = HEX_PATTERN.exec(input.trim());
  if (!match) return null;
  let digits = match[1];
  if (digits.length === 3) digits = digits.split('').map((c) => c + c).join('');
  return `#${digits.toUpperCase()}`;
}

export function hexToRgb(hex: string): Rgb | null {
  const normalized = normalizeHex(hex);
  if (!normalized) return null;
  const value = parseInt(normalized.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function rgbToHex(rgb: Rgb): string {
  return `#${rgb.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

export function channelToLinear(value: number): number {
  const c = value / 255;
  // WCAG 2.x writes the threshold as 0.03928; the sRGB standard value is 0.04045.
  // The two give identical results for 8-bit input.
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** WCAG relative luminance (0 = black, 1 = white). */
export function relativeLuminance(rgb: Rgb): number {
  return 0.2126 * channelToLinear(rgb[0]) + 0.7152 * channelToLinear(rgb[1]) + 0.0722 * channelToLinear(rgb[2]);
}

/** WCAG contrast ratio, from 1 to 21. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface ContrastCheck {
  id: string;
  label: string;
  required: number;
  pass: boolean;
}

/**
 * WCAG 2.x contrast thresholds. Large text is 18pt (24px) regular or 14pt (about
 * 18.66px) bold and up. Ratios are compared unrounded.
 */
export function wcagChecks(ratio: number): ContrastCheck[] {
  const rows: Array<[string, string, number]> = [
    ['aa-normal', 'AA · normal text', 4.5],
    ['aa-large', 'AA · large text', 3],
    ['aaa-normal', 'AAA · normal text', 7],
    ['aaa-large', 'AAA · large text', 4.5],
    ['aa-ui', 'AA · UI components and graphics', 3],
  ];
  return rows.map(([id, label, required]) => ({ id, label, required, pass: ratio >= required }));
}

/** sRGB (0-255) to CIE L*a*b* (D65). */
export function rgbToLab(rgb: Rgb): [number, number, number] {
  const r = channelToLinear(rgb[0]);
  const g = channelToLinear(rgb[1]);
  const b = channelToLinear(rgb[2]);
  const x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  const z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883;
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

/** CIE76 color difference (Euclidean distance in L*a*b*). A rough perceptual measure. */
export function deltaE76(a: Rgb, b: Rgb): number {
  const [l1, a1, b1] = rgbToLab(a);
  const [l2, a2, b2] = rgbToLab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
}
