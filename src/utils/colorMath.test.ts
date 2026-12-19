import { describe, expect, it } from 'vitest';
import { contrastRatio, deltaE76, hexToRgb, normalizeHex, relativeLuminance, rgbToHex, rgbToLab, wcagChecks } from './colorMath';

describe('hex parsing', () => {
  it('normalises short, long and prefixless forms', () => {
    expect(normalizeHex('#abc')).toBe('#AABBCC');
    expect(normalizeHex('1e88e5')).toBe('#1E88E5');
    expect(normalizeHex(' #FFFFFF ')).toBe('#FFFFFF');
  });
  it('rejects invalid values', () => {
    for (const bad of ['', '#12', '#12345', 'xyz123', '#GGGGGG', '#1234567']) expect(normalizeHex(bad)).toBeNull();
  });
  it('round-trips rgb and hex', () => {
    expect(hexToRgb('#1E88E5')).toEqual([30, 136, 229]);
    expect(rgbToHex([30, 136, 229])).toBe('#1E88E5');
  });
});

describe('WCAG contrast', () => {
  it('black on white is 21:1', () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
  });
  it('identical colors are 1:1', () => {
    expect(contrastRatio([12, 99, 200], [12, 99, 200])).toBeCloseTo(1, 9);
  });
  it('is symmetric', () => {
    expect(contrastRatio([10, 20, 30], [200, 210, 220])).toBeCloseTo(contrastRatio([200, 210, 220], [10, 20, 30]), 9);
  });
  it('#767676 on white passes AA (4.54) and #777777 does not (4.48)', () => {
    const white = [255, 255, 255] as const;
    expect(contrastRatio([0x76, 0x76, 0x76], white)).toBeCloseTo(4.54, 2);
    expect(contrastRatio([0x77, 0x77, 0x77], white)).toBeCloseTo(4.48, 2);
    expect(wcagChecks(contrastRatio([0x76, 0x76, 0x76], white)).find((c) => c.id === 'aa-normal')?.pass).toBe(true);
    expect(wcagChecks(contrastRatio([0x77, 0x77, 0x77], white)).find((c) => c.id === 'aa-normal')?.pass).toBe(false);
  });
  it('relative luminance of white is 1 and black is 0', () => {
    expect(relativeLuminance([255, 255, 255])).toBeCloseTo(1, 9);
    expect(relativeLuminance([0, 0, 0])).toBe(0);
  });
  it('applies the AA/AAA thresholds', () => {
    const at = (ratio: number) => Object.fromEntries(wcagChecks(ratio).map((c) => [c.id, c.pass]));
    expect(at(7)).toEqual({ 'aa-normal': true, 'aa-large': true, 'aaa-normal': true, 'aaa-large': true, 'aa-ui': true });
    expect(at(4.5)).toEqual({ 'aa-normal': true, 'aa-large': true, 'aaa-normal': false, 'aaa-large': true, 'aa-ui': true });
    expect(at(3)).toEqual({ 'aa-normal': false, 'aa-large': true, 'aaa-normal': false, 'aaa-large': false, 'aa-ui': true });
    expect(at(2.99)).toEqual({ 'aa-normal': false, 'aa-large': false, 'aaa-normal': false, 'aaa-large': false, 'aa-ui': false });
  });
});

describe('Lab and delta E', () => {
  it('white is L*=100 and neutral', () => {
    const [l, a, b] = rgbToLab([255, 255, 255]);
    expect(l).toBeCloseTo(100, 1);
    expect(Math.abs(a)).toBeLessThan(0.05);
    expect(Math.abs(b)).toBeLessThan(0.05);
  });
  it('identical colors have delta E 0, and distinct colors are larger', () => {
    expect(deltaE76([10, 20, 30], [10, 20, 30])).toBe(0);
    expect(deltaE76([255, 0, 0], [0, 255, 0])).toBeGreaterThan(50);
  });
});
