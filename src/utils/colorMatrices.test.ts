import { describe, expect, it } from 'vitest';
import { IDENTITY, severityMatrix, blendMatrix, ACHROMATOPSIA } from './colorMatrices';
import type { CvdFamily } from '../types/simulation';

const FAMILIES: CvdFamily[] = ['protan', 'deutan', 'tritan'];

describe('Machado severity tables', () => {
  it('severity 0 is the identity matrix', () => {
    for (const family of FAMILIES) {
      severityMatrix(family, 0).forEach((v, i) => expect(v).toBeCloseTo(IDENTITY[i], 6));
    }
  });

  it('severity 1.0 matches the published dichromacy matrices', () => {
    const published: Record<CvdFamily, number[]> = {
      protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
      deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
      tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
    };
    for (const family of FAMILIES) {
      severityMatrix(family, 1).forEach((v, i) => expect(v).toBeCloseTo(published[family][i], 6));
    }
  });

  it('every row of every tabulated matrix sums to 1 so neutral colors stay neutral (catches transcription typos)', () => {
    for (const family of FAMILIES) {
      for (let step = 0; step <= 10; step++) {
        const m = severityMatrix(family, step / 10);
        for (let row = 0; row < 3; row++) {
          expect(m[row * 3] + m[row * 3 + 1] + m[row * 3 + 2]).toBeCloseTo(1, 4);
        }
      }
    }
  });

  it('interpolates linearly between the two nearest table entries', () => {
    for (const family of FAMILIES) {
      const a = severityMatrix(family, 0.4);
      const b = severityMatrix(family, 0.5);
      const mid = severityMatrix(family, 0.45);
      mid.forEach((v, i) => expect(v).toBeCloseTo((a[i] + b[i]) / 2, 6));
    }
  });

  it('clamps severity outside 0-1', () => {
    severityMatrix('protan', 5).forEach((v, i) => expect(v).toBeCloseTo(severityMatrix('protan', 1)[i], 9));
    severityMatrix('protan', -2).forEach((v, i) => expect(v).toBeCloseTo(IDENTITY[i], 9));
  });

  it('intermediate severities are not a straight blend with identity', () => {
    const table = severityMatrix('protan', 0.5);
    const blend = blendMatrix(severityMatrix('protan', 1), 0.5);
    expect(Math.abs(table[0] - blend[0])).toBeGreaterThan(0.05);
  });
});

describe('achromatopsia matrix', () => {
  it('has identical rows that sum to 1', () => {
    expect(ACHROMATOPSIA[0] + ACHROMATOPSIA[1] + ACHROMATOPSIA[2]).toBeCloseTo(1, 6);
    expect(ACHROMATOPSIA.slice(0, 3)).toEqual(ACHROMATOPSIA.slice(3, 6));
  });
});
