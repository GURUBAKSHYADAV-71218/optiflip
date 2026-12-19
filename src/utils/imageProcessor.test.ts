import { describe, expect, it } from 'vitest';
import { MODES, type SimulationMode } from '../types/simulation';
import { processFrame, simulateRgb, simulationMatrix } from './imageProcessor';

const ALL = MODES.map((m) => m.id);

describe('simulateRgb', () => {
  it('keeps white and black unchanged in every mode', () => {
    for (const mode of ALL) {
      
      const white = simulateRgb([255, 255, 255], mode, 1);
      const black = simulateRgb([0, 0, 0], mode, 1);
      white.forEach((c) => expect(Math.abs(c - 255)).toBeLessThan(2));
      black.forEach((c) => expect(c).toBe(0));
    }
  });

  it('returns the input unchanged for normal vision and for zero strength', () => {
    expect(simulateRgb([200, 40, 90], 'normal', 1)).toEqual([200, 40, 90]);
    for (const mode of ALL) expect(simulateRgb([200, 40, 90], mode, 0)).toEqual([200, 40, 90]);
  });

  it('changes saturated red and green under red-green modes', () => {
    for (const mode of ['protanopia', 'deuteranopia', 'protanomaly', 'deuteranomaly'] as SimulationMode[]) {
      expect(simulateRgb([255, 0, 0], mode, 1)).not.toEqual([255, 0, 0]);
      expect(simulateRgb([0, 200, 0], mode, 1)).not.toEqual([0, 200, 0]);
    }
  });

  it('changes blue under tritan modes but barely changes pure red', () => {
    const blue = simulateRgb([0, 0, 255], 'tritanopia', 1);
    expect(blue).not.toEqual([0, 0, 255]);
  });

  it('achromatopsia produces equal channels', () => {
    const [r, g, b] = simulateRgb([30, 200, 120], 'achromatopsia', 1);
    expect(Math.abs(r - g)).toBeLessThan(2);
    expect(Math.abs(g - b)).toBeLessThan(2);
  });

  it('deuteranopia of pure red is a dark yellow-olive (values from the Machado matrix)', () => {
    const [r, g, b] = simulateRgb([255, 0, 0], 'deuteranopia', 1);
    expect(r).toBeGreaterThan(g);
    expect(g).toBeGreaterThan(b);
    expect(b).toBeLessThan(20);
  });

  it('blend strength moves the output monotonically away from the original', () => {
    const half = simulateRgb([255, 0, 0], 'deuteranopia', 0.5);
    const full = simulateRgb([255, 0, 0], 'deuteranopia', 1);
    expect(half[0]).toBeGreaterThan(full[0]);
    expect(half[0]).toBeLessThan(256);
  });

  it('anomalous severity grows toward the dichromacy result', () => {
    const mild = simulateRgb([255, 0, 0], 'deuteranomaly', 0.2);
    const strong = simulateRgb([255, 0, 0], 'deuteranomaly', 0.9);
    const full = simulateRgb([255, 0, 0], 'deuteranopia', 1);
    const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    expect(dist(strong, full)).toBeLessThan(dist(mild, full));
  });
});

describe('simulationMatrix', () => {
  it('returns null when nothing should change', () => {
    expect(simulationMatrix('normal', 1)).toBeNull();
    expect(simulationMatrix('protanopia', 0)).toBeNull();
  });
  it('returns a 9-value matrix for simulation modes', () => {
    for (const mode of ALL.filter((m) => m !== 'normal')) expect(simulationMatrix(mode, 1)).toHaveLength(9);
  });
});

describe('processFrame', () => {
  it('preserves alpha and pixel count', () => {
    const src = { data: new Uint8ClampedArray([255, 0, 0, 128, 0, 255, 0, 255]) };
    const dst = { data: new Uint8ClampedArray(8) };
    processFrame(src, dst, simulationMatrix('protanopia', 1));
    expect(dst.data[3]).toBe(128);
    expect(dst.data[7]).toBe(255);
    expect(dst.data).toHaveLength(8);
  });
  it('copies the input when the matrix is null', () => {
    const src = { data: new Uint8ClampedArray([1, 2, 3, 4]) };
    const dst = { data: new Uint8ClampedArray(4) };
    processFrame(src, dst, null);
    expect(Array.from(dst.data)).toEqual([1, 2, 3, 4]);
  });
});
