import { describe, expect, it } from 'vitest';
import { buildImageReportJson, buildImageReportText } from './imageReport';

const palette = [{ hex: '#d62728', share: 0.6 }, { hex: '#2ca02c', share: 0.4 }];
const byMode = [{ mode: 'deuteranopia' as const, pairs: [{ a: 0, b: 1, deltaE: 6.2, newlyConfusable: true }] }, { mode: 'tritanopia' as const, pairs: [] }];

describe('image report', () => {
  it('text lists colours, flagged pairs and the disclaimer', () => {
    const t = buildImageReportText('Sample scene', palette, byMode);
    expect(t).toContain('#d62728  60.0%');
    expect(t).toContain('#d62728 and #2ca02c: simulated ΔE 6.2');
    expect(t).toContain('newly confusable');
    expect(t).toContain('none flagged');
    expect(t).toContain('not a certification');
  });
  it('json parses and carries the same data', () => {
    const j = JSON.parse(buildImageReportJson('Sample scene', palette, byMode, new Date('2026-01-01T00:00:00Z')));
    expect(j.kind).toBe('image-color-check');
    expect(j.generatedAt).toBe('2026-01-01T00:00:00.000Z');
    expect(j.colors[0]).toEqual({ hex: '#d62728', sharePercent: 60 });
    expect(j.flaggedPairs[0].pairs[0].a).toBe('#d62728');
    expect(j.flaggedPairs[0].pairs[0].originalDeltaE76).toBeGreaterThan(30);
    expect(j.flaggedPairs[1].pairs).toEqual([]);
  });
  it('handles an empty selection', () => {
    expect(buildImageReportText('x', [], [])).toContain('No simulation selected.');
  });
});
