import { describe, expect, it } from 'vitest';
import { buildReportJson, REPORT_DISCLAIMER } from './report';

describe('buildReportJson', () => {
  it('includes the source, simulations and disclaimer', () => {
    const json = buildReportJson(
      { sourceLabel: 'Test scene', sourceWidth: 960, sourceHeight: 600, modes: [{ mode: 'deuteranopia', valuePercent: 100 }, { mode: 'protanomaly', valuePercent: 50 }] },
      new Date('2026-01-01T00:00:00Z'),
    );
    const parsed = JSON.parse(json);
    expect(parsed.generatedAt).toBe('2026-01-01T00:00:00.000Z');
    expect(parsed.simulations).toHaveLength(2);
    expect(parsed.simulations[1].control).toBe('Severity');
    expect(parsed.disclaimer).toBe(REPORT_DISCLAIMER);
  });
});
