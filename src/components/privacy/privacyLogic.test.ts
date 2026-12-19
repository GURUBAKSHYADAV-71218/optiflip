import { describe, it, expect } from 'vitest';
import { byteLength, formatBytes, inspectKeys, permissionReadout } from './privacyLogic';

describe('privacyLogic', () => {
  it('counts UTF-8 bytes', () => {
    expect(byteLength('abc')).toBe(3);
    expect(byteLength('é')).toBe(2);
  });
  it('formats sizes', () => {
    expect(formatBytes(12)).toBe('12 bytes');
    expect(formatBytes(2048)).toBe('2.0 KB (2048 bytes)');
    expect(formatBytes(-1)).toBe('unknown size');
  });
  it('inspects keys through the reader', () => {
    const rows = inspectKeys(['a', 'b'], (k) => (k === 'a' ? 'xyz' : null));
    expect(rows[0]).toEqual({ key: 'a', bytes: 4 });
    expect(rows[1]).toEqual({ key: 'b', bytes: null });
  });
  it('maps permission states', () => {
    expect(permissionReadout('granted')).toBe('granted');
    expect(permissionReadout('weird')).toBe('unknown');
    expect(permissionReadout(undefined)).toBe('unknown');
  });
});
