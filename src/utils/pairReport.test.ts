import { describe, it, expect } from 'vitest';
import { buildPairReportJson, buildPairReportText, NON_NORMAL_MODES } from './pairReport';

describe('pair report', () => {
  it('excludes the normal mode', () => {
    expect(NON_NORMAL_MODES).toHaveLength(7);
    expect(NON_NORMAL_MODES).not.toContain('normal');
  });
  it('writes black on white as 21:1 and lists every pass', () => {
    const text = buildPairReportText('#000000', '#FFFFFF');
    expect(text).toContain('21.00:1');
    expect(text).toContain('AAA · normal text (needs 7:1): pass');
    expect(text).toContain('not a certification');
  });
  it('returns empty output for invalid colors', () => {
    expect(buildPairReportText('zz', '#FFFFFF')).toBe('');
    expect(buildPairReportJson('zz', '#FFFFFF')).toBe('{}');
  });
  it('produces parseable JSON with one entry per mode', () => {
    const parsed = JSON.parse(buildPairReportJson('#767676', '#FFFFFF', NON_NORMAL_MODES, new Date('2026-01-01T00:00:00Z')));
    expect(parsed.simulations).toHaveLength(7);
    expect(parsed.wcagContrastRatio).toBe(4.54);
    expect(parsed.generatedAt).toBe('2026-01-01T00:00:00.000Z');
  });
});
