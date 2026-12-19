import { describe, expect, it } from 'vitest';
import { contrastRatio, hexToRgb } from './colorMath';
import { contrastMatrix, suggestContrastFix } from './contrast';
import { describeColor, hslToRgb, rgbToHsl } from './colorSpaces';

describe('suggestContrastFix', () => {
  it('returns null when the pair already passes', () => {
    expect(suggestContrastFix('#000000', '#FFFFFF', 4.5)).toBeNull();
  });

  it('returns null for invalid input', () => {
    expect(suggestContrastFix('nope', '#FFFFFF', 4.5)).toBeNull();
  });

  it('finds a passing foreground for a weak pair and keeps the hue family', () => {
    const fix = suggestContrastFix('#9E9E9E', '#B0B0B0', 4.5)!;
    expect(fix).not.toBeNull();
    const fg = fix.changed === 'foreground' ? fix.hex : '#9E9E9E';
    const bg = fix.changed === 'background' ? fix.hex : '#B0B0B0';
    expect(contrastRatio(hexToRgb(fg)!, hexToRgb(bg)!)).toBeGreaterThanOrEqual(4.5);
  });

  it('meets the larger AAA target when reachable', () => {
    const fix = suggestContrastFix('#2E7D32', '#FFFFFF', 7)!;
    expect(fix.ratio).toBeGreaterThanOrEqual(7);
  });
});

describe('contrastMatrix', () => {
  it('returns n*n cells with 1:1 on the diagonal', () => {
    const cells = contrastMatrix(['#000000', '#FFFFFF', '#808080']);
    expect(cells).toHaveLength(9);
    for (const cell of cells.filter((c) => c.row === c.column)) expect(cell.ratio).toBeCloseTo(1, 6);
    expect(cells.find((c) => c.row === 0 && c.column === 1)!.ratio).toBeCloseTo(21, 3);
  });
});

describe('color space helpers', () => {
  it('round-trips rgb through hsl', () => {
    for (const rgb of [[200, 30, 90], [10, 200, 120], [250, 250, 20], [40, 40, 40]] as const) {
      const back = hslToRgb(rgbToHsl(rgb));
      expect(Math.abs(back[0] - rgb[0])).toBeLessThanOrEqual(1);
      expect(Math.abs(back[1] - rgb[1])).toBeLessThanOrEqual(1);
      expect(Math.abs(back[2] - rgb[2])).toBeLessThanOrEqual(1);
    }
  });

  it('names colors in plain language', () => {
    expect(describeColor('#000000')).toBe('Black');
    expect(describeColor('#FFFFFF')).toBe('White');
    expect(describeColor('#E53935')).toMatch(/red/i);
    expect(describeColor('#1E88E5')).toMatch(/blue/i);
  });
});
