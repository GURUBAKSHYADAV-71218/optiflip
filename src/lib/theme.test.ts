import { describe, expect, it } from 'vitest';
import { cleanName, emptyPassport, validatePassport, MAX_NAME_LENGTH } from './passport';
import { resolveTheme } from './theme';

describe('resolveTheme', () => {
  it('follows the system only when asked to', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
});

describe('display name and theme in the Passport', () => {
  it('defaults to system theme and no name', () => {
    const p = emptyPassport();
    expect(p.preferences.theme).toBe('system');
    expect(p.preferences.displayName).toBe('');
  });
  it('cleans names: trims, bounds length, strips markup characters', () => {
    expect(cleanName('  Asha   K  ')).toBe('Asha K');
    expect(cleanName('<b>x</b>')).toBe('b x /b');
    expect(cleanName('a'.repeat(100)).length).toBe(MAX_NAME_LENGTH);
  });
  it('accepts old files without the new fields and rejects unknown themes', () => {
    const old = { app: 'OptiFlip', schemaVersion: 1, preferences: { mode: 'tritanopia', severity: 20 } };
    const r = validatePassport(old);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.passport.preferences.theme).toBe('system');
    const bad = validatePassport({ ...old, preferences: { ...old.preferences, theme: 'neon', displayName: 'Ravi' } });
    if (bad.ok) {
      expect(bad.passport.preferences.theme).toBe('system');
      expect(bad.passport.preferences.displayName).toBe('Ravi');
    } else throw new Error('should import');
  });
});
