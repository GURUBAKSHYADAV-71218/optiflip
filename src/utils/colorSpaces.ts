import { hexToRgb, rgbToHex, type Rgb } from './colorMath';

export type Hsl = readonly [number, number, number];

/** RGB (0-255) to HSL with h in degrees, s and l in 0-1. */
export function rgbToHsl(rgb: Rgb): [number, number, number] {
  const r = rgb[0] / 255;
  const g = rgb[1] / 255;
  const b = rgb[2] / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}

export function hslToRgb(hsl: Hsl): [number, number, number] {
  const [h, s, l] = hsl;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

/** A plain-language name such as "Deep green" or "Light gray", from hue, saturation and lightness. */
export function describeColor(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const [h, s, l] = rgbToHsl(rgb);
  const tone = l < 0.22 ? 'Very dark ' : l < 0.4 ? 'Deep ' : l > 0.8 ? 'Light ' : l > 0.65 ? 'Soft ' : '';
  if (s < 0.1) return l < 0.12 ? 'Black' : l > 0.92 ? 'White' : `${tone || ''}${tone ? 'gray' : 'Gray'}`;
  const names: Array<[number, string]> = [
    [15, 'red'], [45, 'orange'], [65, 'yellow'], [95, 'lime'], [160, 'green'], [195, 'teal'],
    [255, 'blue'], [290, 'violet'], [335, 'pink'], [361, 'red'],
  ];
  const name = names.find(([limit]) => h < limit)?.[1] ?? 'red';
  const base = tone ? name : name.charAt(0).toUpperCase() + name.slice(1);
  return `${tone}${base}`;
}

export function hexFromHsl(hsl: Hsl): string {
  return rgbToHex(hslToRgb(hsl));
}
