import { describe, expect, it } from 'vitest';
import { extractPalette } from './extractPalette';

function solid(rgb: [number, number, number], pixels: number, alpha = 255): number[] {
  const out: number[] = [];
  for (let i = 0; i < pixels; i++) out.push(rgb[0], rgb[1], rgb[2], alpha);
  return out;
}

describe('extractPalette', () => {
  it('finds the dominant colors of a two-color image, largest first', () => {
    const data = new Uint8ClampedArray([...solid([255, 0, 0], 300), ...solid([0, 0, 255], 100)]);
    const palette = extractPalette(data, 2);
    expect(palette).toHaveLength(2);
    expect(palette[0].hex).toBe('#FF0000');
    expect(palette[1].hex).toBe('#0000FF');
    expect(palette[0].share).toBeCloseTo(0.75, 2);
  });

  it('is deterministic', () => {
    const data = new Uint8ClampedArray([...solid([10, 200, 30], 50), ...solid([200, 10, 30], 70), ...solid([30, 30, 200], 20)]);
    expect(extractPalette(data, 3)).toEqual(extractPalette(data, 3));
  });

  it('ignores transparent pixels', () => {
    const data = new Uint8ClampedArray([...solid([0, 255, 0], 100, 0), ...solid([9, 9, 9], 10)]);
    const palette = extractPalette(data, 2);
    expect(palette).toHaveLength(1);
    expect(palette[0].hex).toBe('#090909');
  });

  it('returns nothing for empty input', () => {
    expect(extractPalette(new Uint8ClampedArray(0), 4)).toEqual([]);
  });

  it('never returns more colors than requested', () => {
    const data = new Uint8ClampedArray(Array.from({ length: 4000 }, (_, i) => (i % 4 === 3 ? 255 : (i * 37) % 256)));
    expect(extractPalette(data, 5).length).toBeLessThanOrEqual(5);
  });
});
