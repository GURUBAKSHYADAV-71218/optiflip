import { describe, it, expect } from 'vitest';
import { contrastLevel, formatRatio, makePaletteId, mergeColors, paletteVariations, parseHexList, rotateHue, withLightness } from './colorTools';
import { hexToRgb } from './colorMath';
import { rgbToHsl } from './colorSpaces';

describe('parseHexList', () => {
  it('normalises, dedupes and reports rejects', () => {
    const r = parseHexList('#abc, 112233;#AABBCC  zzz\n#112233');
    expect(r.colors).toEqual(['#AABBCC', '#112233']);
    expect(r.rejected).toEqual(['zzz']);
  });
  it('respects max', () => {
    expect(parseHexList('#000 #111 #222', 2).colors).toHaveLength(2);
  });
});

describe('mergeColors', () => {
  it('adds new colors up to the cap and counts skipped', () => {
    const r = mergeColors(['#000000'], ['#111111', '#000000', '#222222', 'nope'], 2);
    expect(r.colors).toEqual(['#000000', '#111111']);
    expect(r.added).toBe(1);
    expect(r.skipped).toBe(1);
  });
});

describe('hue and lightness', () => {
  it('rotates red by 180 degrees to cyan', () => {
    expect(rotateHue('#FF0000', 180)).toBe('#00FFFF');
  });
  it('leaves gray unchanged', () => {
    expect(rotateHue('#808080', 120)).toBe('#808080');
  });
  it('wraps negative rotation', () => {
    expect(rotateHue('#FF0000', -120)).toBe('#0000FF');
  });
  it('sets lightness and keeps hue', () => {
    const out = withLightness('#FF0000', 0.25);
    expect(out).toBe('#800000');
    const rgb = hexToRgb(out ?? '#000000');
    expect(rgbToHsl(rgb ?? [0, 0, 0])[0]).toBeCloseTo(0, 5);
  });
  it('returns null for invalid input', () => {
    expect(withLightness('nope', 0.5)).toBeNull();
    expect(rotateHue('nope', 10)).toBeNull();
  });
});

describe('paletteVariations', () => {
  it('builds the documented variations', () => {
    const v = paletteVariations('#ff0000');
    expect(v.map((x) => x.id)).toEqual(['complementary', 'analogous', 'triadic', 'split', 'tints']);
    expect(v[0].colors).toEqual(['#FF0000', '#00FFFF']);
    expect(v[1].colors).toHaveLength(3);
    expect(v[1].colors[1]).toBe('#FF0000');
    expect(v[2].colors).toEqual(['#FF0000', '#00FF00', '#0000FF']);
    expect(v[4].colors).toHaveLength(5);
  });
  it('is empty for invalid base', () => {
    expect(paletteVariations('x')).toHaveLength(0);
  });
});

describe('ratio formatting and levels', () => {
  it('floors instead of rounding up', () => {
    expect(formatRatio(4.499)).toBe('4.49');
    expect(formatRatio(21)).toBe('21.00');
    expect(formatRatio(4.5)).toBe('4.50');
  });
  it('maps ratios to levels at the thresholds', () => {
    expect(contrastLevel(7)).toBe('AAA');
    expect(contrastLevel(6.99)).toBe('AA');
    expect(contrastLevel(4.5)).toBe('AA');
    expect(contrastLevel(3)).toBe('Large text and UI only');
    expect(contrastLevel(2.99)).toBe('Fail');
  });
});

describe('makePaletteId', () => {
  it('is deterministic for given inputs and prefixed', () => {
    expect(makePaletteId(1000, 0)).toMatch(/^p-[0-9a-z]+-00$/);
    expect(makePaletteId(1000, 0.5)).not.toBe(makePaletteId(1000, 0));
  });
});
