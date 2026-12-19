import { describe, expect, it } from 'vitest';
import { ANIMALS } from '../data/animals';
import { deltaE76 } from './colorMath';
import { animalMatrix, catchForLinearRgb, dichromatMatrix, govardovskiiA1, receptorResponse, sensitivityCurve, WAVELENGTHS } from './visionModel';
import { simulateWithMatrix } from './imageProcessor';

describe('Govardovskii A1 template', () => {
  it('peaks at about 1 at its own peak wavelength', () => {
    for (const peak of [344, 417, 455, 530, 555, 566]) {
      expect(govardovskiiA1(peak, peak)).toBeCloseTo(1, 1);
    }
  });

  it('falls off away from the peak and stays positive', () => {
    const curve = sensitivityCurve(555);
    expect(curve).toHaveLength(WAVELENGTHS.length);
    expect(govardovskiiA1(430, 555)).toBeLessThan(0.3);
    expect(govardovskiiA1(700, 555)).toBeLessThan(0.2);
    expect(Math.min(...curve)).toBeGreaterThan(0);
  });

  it('shifts the curve with the peak', () => {
    expect(govardovskiiA1(500, 530)).toBeGreaterThan(govardovskiiA1(500, 560));
  });
});

describe('receptor response', () => {
  it('sums to one across the three display primaries', () => {
    for (const peak of [429, 555]) {
      const r = receptorResponse(peak);
      expect(r[0] + r[1] + r[2]).toBeCloseTo(1, 6);
    }
  });

  it('gives every receptor the same response to white', () => {
    const a = catchForLinearRgb([429, 555, 600], [1, 1, 1]);
    for (const value of a) expect(value).toBeCloseTo(1, 6);
  });

  it('favours the primary nearest the peak', () => {
    const short = receptorResponse(429);
    const long = receptorResponse(555);
    expect(short[2]).toBeGreaterThan(short[0]);
    expect(long[1]).toBeGreaterThan(long[2]);
  });
});

describe('two-receptor (dichromat) matrix', () => {
  const dog = dichromatMatrix(429, 555)!;
  const apply = (rgb: [number, number, number]) => simulateWithMatrix(rgb, dog);

  it('exists for the sourced dichromats and is rank two', () => {
    expect(dog).not.toBeNull();
    const [a, b, c, d, e, f, g, h, i] = dog;
    const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
    expect(Math.abs(det)).toBeLessThan(1e-9);
  });

  it('keeps neutral grays neutral', () => {
    for (const v of [30, 128, 220]) {
      const out = apply([v, v, v]);
      expect(Math.abs(out[0] - v)).toBeLessThanOrEqual(2);
      expect(Math.abs(out[1] - v)).toBeLessThanOrEqual(2);
      expect(Math.abs(out[2] - v)).toBeLessThanOrEqual(2);
    }
  });

  it('collapses red and green but keeps blue and yellow apart', () => {
    const red: [number, number, number] = [220, 40, 40];
    const green: [number, number, number] = [40, 150, 40];
    const blue: [number, number, number] = [40, 60, 220];
    const yellow: [number, number, number] = [230, 210, 40];
    const before = deltaE76(red, green);
    const after = deltaE76(apply(red), apply(green));
    expect(after).toBeLessThan(before * 0.2);
    expect(deltaE76(apply(blue), apply(yellow))).toBeGreaterThan(40);
  });

  it('is built only for exactly two peaks', () => {
    expect(animalMatrix([429])).toBeNull();
    expect(animalMatrix([429, 500, 555])).toBeNull();
    expect(animalMatrix([555, 429])).toEqual(animalMatrix([429, 555]));
  });
});

describe('animal catalogue integrity', () => {
  it('has 24 unique entries', () => {
    expect(ANIMALS).toHaveLength(24);
    expect(new Set(ANIMALS.map((a) => a.id)).size).toBe(24);
  });

  it('only offers a preview where two sourced visible peaks exist', () => {
    for (const animal of ANIMALS.filter((a) => a.preview)) {
      expect(animalMatrix(animal.preview!.peaksNm)).not.toBeNull();
      expect(animal.tier === 'A' || animal.tier === 'B').toBe(true);
    }
  });

  it('never gives Tier C entries receptor values or a preview', () => {
    for (const animal of ANIMALS.filter((a) => a.tier === 'C')) {
      expect(animal.receptors).toHaveLength(0);
      expect(animal.preview).toBeNull();
    }
  });

  it('lists a source for every entry that has numeric peaks', () => {
    for (const animal of ANIMALS.filter((a) => a.receptors.some((r) => r.peakNm !== null))) {
      expect(animal.sources.length).toBeGreaterThan(0);
    }
  });

  it('keeps Tier A entries free of category-only or indicative peaks', () => {
    for (const animal of ANIMALS.filter((a) => a.tier === 'A')) {
      for (const receptor of animal.receptors) {
        expect(receptor.peakNm).not.toBeNull();
        expect(receptor.indicative).toBeFalsy();
      }
    }
  });
});
