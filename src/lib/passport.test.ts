import { describe, expect, it } from 'vitest';
import { emptyPassport, exportPassportText, parsePassportText, validatePassport, PASSPORT_VERSION } from './passport';

describe('Vision Passport validation', () => {
  it('accepts an exported passport and round-trips it', () => {
    const original = emptyPassport(new Date('2026-01-01T00:00:00Z'));
    original.favouriteAnimals = ['dog', 'cat'];
    original.savedPalettes = [{ id: 'p1', name: 'Test', colors: ['#112233', '#AABBCC'], savedAt: '2026-01-01T00:00:00Z' }];
    original.quest = { basics: { score: 3, total: 5, completedAt: '2026-01-02T00:00:00Z' } };
    const result = parsePassportText(exportPassportText(original));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.passport.favouriteAnimals).toEqual(['dog', 'cat']);
      expect(result.passport.savedPalettes[0].colors).toEqual(['#112233', '#AABBCC']);
      expect(result.passport.quest.basics.score).toBe(3);
    }
  });

  it('rejects text that is not JSON', () => {
    const result = parsePassportText('{nope');
    expect(result.ok).toBe(false);
  });

  it('rejects files from other apps and newer versions', () => {
    expect(validatePassport({ app: 'Other', schemaVersion: 1 }).ok).toBe(false);
    expect(validatePassport({ app: 'OptiFlip', schemaVersion: PASSPORT_VERSION + 1 }).ok).toBe(false);
    expect(validatePassport([]).ok).toBe(false);
    expect(validatePassport({ app: 'OptiFlip' }).ok).toBe(false);
  });

  it('cleans bad values instead of trusting them', () => {
    const result = validatePassport({
      app: 'OptiFlip',
      schemaVersion: 1,
      preferences: { mode: 'deuteranopia', severity: 9999 },
      favouriteAnimals: ['dog', '<script>', 42],
      savedPalettes: [{ name: 'Ok', colors: ['#ABC', 'red', 7] }, { name: 'Bad', colors: ['nope'] }, 'junk'],
      quest: { basics: { score: 99, total: 5 }, fine: { score: 2, total: 4 } },
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.passport.preferences.severity).toBe(100);
      expect(result.passport.favouriteAnimals).toEqual(['dog']);
      expect(result.passport.savedPalettes).toHaveLength(1);
      expect(result.passport.savedPalettes[0].colors).toEqual(['#AABBCC']);
      expect(Object.keys(result.passport.quest)).toEqual(['fine']);
    }
  });

  it('refuses an unknown simulation mode in preferences', () => {
    const result = validatePassport({ app: 'OptiFlip', schemaVersion: 1, preferences: { mode: 'made-up', severity: 10 } });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.passport.preferences.mode).toBe('deuteranopia');
  });
});
