import { describe, expect, it } from 'vitest';
import { analyzePair, buildSuggestions, findSimilarPairs, simulateHex } from './accessibility';
import { hexToRgb } from './colorMath';

describe('analyzePair', () => {
  it('returns one result per mode with sensible ratios', () => {
    const results = analyzePair('#000000', '#FFFFFF', ['normal', 'deuteranopia']);
    expect(results).toHaveLength(2);
    expect(results[0].ratio).toBeCloseTo(21, 3);
  });
  it('returns nothing for invalid colors', () => {
    expect(analyzePair('nope', '#FFFFFF', ['normal'])).toEqual([]);
  });
  it('flags red-on-green as newly confusable under a red-green mode', () => {
    const results = analyzePair('#C62828', '#2E7D32', ['deuteranopia']);
    expect(results[0].newlyConfusable).toBe(true);
  });
});

describe('simulateHex', () => {
  it('leaves normal vision unchanged', () => {
    expect(simulateHex('#E53935', 'normal')).toBe('#E53935');
  });
});

describe('findSimilarPairs', () => {
  it('finds near-identical colors', () => {
    const a = hexToRgb('#808080')!;
    const b = hexToRgb('#818181')!;
    const c = hexToRgb('#FF0000')!;
    const pairs = findSimilarPairs([a, b, c], [a, b, c]);
    expect(pairs).toHaveLength(1);
    expect(pairs[0].a).toBe(0);
    expect(pairs[0].b).toBe(1);
  });
});

describe('buildSuggestions', () => {
  it('always recommends not relying on color alone', () => {
    expect(buildSuggestions(10, []).join(' ')).toContain('Do not rely on color alone');
  });
  it('recommends more contrast for low ratios', () => {
    expect(buildSuggestions(2, []).join(' ')).toContain('lightness difference');
  });
});
