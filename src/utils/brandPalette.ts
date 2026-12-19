import type { Palette, PaletteColor } from './palettes';

/** Current OptiFlip brand tokens (the interface palette in palettes.ts still lists an older theme). */
export const BRAND_COLORS: readonly PaletteColor[] = [
  { hex: '#244E3B', name: 'Forest' },
  { hex: '#173B30', name: 'Deep Forest' },
  { hex: '#D5A65A', name: 'Marigold' },
  { hex: '#E5B943', name: 'Saffron' },
  { hex: '#E87952', name: 'Coral' },
  { hex: '#363B73', name: 'Indigo' },
  { hex: '#F4E7D3', name: 'Warm Ivory' },
  { hex: '#F7F0DF', name: 'Parchment' },
];

export const BRAND_PALETTE_ID = 'optiflip-brand';

export const BRAND_PALETTE: Palette = {
  id: BRAND_PALETTE_ID,
  name: 'OptiFlip interface',
  note: 'The brand and surface colors used in this interface today.',
  colors: [...BRAND_COLORS],
};

/** Curated palettes with the stale 'optiflip' entry swapped for the current brand palette. */
export function withBrandPalette(curated: readonly Palette[]): Palette[] {
  return [BRAND_PALETTE, ...curated.filter((palette) => palette.id !== 'optiflip')];
}
