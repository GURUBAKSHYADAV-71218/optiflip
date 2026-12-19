import { normalizeHex } from './colorMath';

export interface PaletteColor {
  hex: string;
  name?: string;
}

export interface Palette {
  id: string;
  name: string;
  note: string;
  colors: PaletteColor[];
}

export const MAX_PALETTE_COLORS = 12;

export const CURATED_PALETTES: readonly Palette[] = [
  {
    id: 'okabe-ito',
    name: 'Okabe–Ito',
    note: 'A published palette by Masataka Okabe and Kei Ito, designed to stay distinguishable across common color vision types.',
    colors: [
      { hex: '#000000', name: 'Black' },
      { hex: '#E69F00', name: 'Orange' },
      { hex: '#56B4E9', name: 'Sky blue' },
      { hex: '#009E73', name: 'Bluish green' },
      { hex: '#F0E442', name: 'Yellow' },
      { hex: '#0072B2', name: 'Blue' },
      { hex: '#D55E00', name: 'Vermillion' },
      { hex: '#CC79A7', name: 'Reddish purple' },
    ],
  },
  {
    id: 'status-classic',
    name: 'Classic status colors',
    note: 'Red, amber and green status colors are everywhere, and they are a well-known trouble spot for red-green deficiencies.',
    colors: [
      { hex: '#D32F2F', name: 'Red' },
      { hex: '#F9A825', name: 'Amber' },
      { hex: '#388E3C', name: 'Green' },
      { hex: '#1976D2', name: 'Blue' },
      { hex: '#7B1FA2', name: 'Purple' },
    ],
  },
  {
    id: 'spectrum',
    name: 'Rainbow spectrum',
    note: 'A familiar rainbow ordering. Hues are separated mainly by hue, so several neighbors may look alike under simulation.',
    colors: [
      { hex: '#E53935', name: 'Red' },
      { hex: '#FB8C00', name: 'Orange' },
      { hex: '#FDD835', name: 'Yellow' },
      { hex: '#43A047', name: 'Green' },
      { hex: '#1E88E5', name: 'Blue' },
      { hex: '#8E24AA', name: 'Purple' },
    ],
  },
  {
    id: 'optiflip',
    name: 'OptiFlip interface',
    note: 'The accent and surface colors used in this interface.',
    colors: [
      { hex: '#05070F', name: 'Near black' },
      { hex: '#18213B', name: 'Navy' },
      { hex: '#9AA6C9', name: 'Muted text' },
      { hex: '#52D0F5', name: 'Cyan' },
      { hex: '#8F82FF', name: 'Violet' },
      { hex: '#FF7AB6', name: 'Pink' },
    ],
  },
];

export function isValidHex(input: string): boolean {
  return normalizeHex(input) !== null;
}

export interface PaletteExportRow {
  name?: string;
  original: string;
  simulated: string;
}

export function paletteToJson(
  name: string,
  modeLabel: string,
  controlLabel: string,
  valuePercent: number,
  rows: PaletteExportRow[],
): string {
  return JSON.stringify(
    {
      app: 'OptiFlip',
      palette: name,
      simulation: { mode: modeLabel, [controlLabel.toLowerCase().replace(/\s+/g, '_')]: `${valuePercent}%` },
      colors: rows,
      note: 'Approximate simulation for education. Not a guarantee of accessibility or a diagnostic result.',
    },
    null,
    2,
  );
}

/** Lower-case, hyphenated identifier part from a colour name. */
function slug(text: string): string {
  const s = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return s || 'colour';
}

/**
 * CSS custom properties for a palette. Names are numbered so they stay unique and stable.
 * The paletteName is only used inside a comment, with any comment terminator removed.
 */
export function paletteToCssVariables(paletteName: string, rows: { name: string; hex: string }[]): string {
  const safeName = paletteName.replace(/\*\//g, '').replace(/[\r\n]+/g, ' ').trim() || 'Palette';
  const lines = rows.map((r, i) => `  --palette-${i + 1}-${slug(r.name)}: ${r.hex.toLowerCase()};`);
  return [
    `/* OptiFlip palette: ${safeName}. Check each pairing with the Accessibility tool; a palette is not accessible by default. */`,
    ':root {',
    ...lines,
    '}',
    '',
  ].join('\n');
}
