import { describe, it, expect } from 'vitest';
import { BRAND_COLORS, BRAND_PALETTE, withBrandPalette } from './brandPalette';
import { CURATED_PALETTES } from './palettes';
import { normalizeHex } from './colorMath';

describe('brand palette', () => {
  it('has eight valid, already-normalised hex colors', () => {
    expect(BRAND_COLORS).toHaveLength(8);
    for (const color of BRAND_COLORS) expect(normalizeHex(color.hex)).toBe(color.hex);
  });
  it('contains the documented tokens', () => {
    const hexes = BRAND_COLORS.map((c) => c.hex);
    expect(hexes).toContain('#244E3B');
    expect(hexes).toContain('#F7F0DF');
  });
  it('replaces the stale interface entry and keeps the others', () => {
    const list = withBrandPalette(CURATED_PALETTES);
    expect(list[0]).toEqual(BRAND_PALETTE);
    expect(list.some((p) => p.id === 'optiflip')).toBeFalsy();
    expect(list).toHaveLength(CURATED_PALETTES.length);
  });
});
