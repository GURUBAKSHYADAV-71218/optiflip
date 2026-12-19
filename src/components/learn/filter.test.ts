import { describe, it, expect } from 'vitest';
import { matchesQuery } from './filter';

describe('matchesQuery', () => {
  it('matches everything for an empty query', () => {
    expect(matchesQuery('   ', ['anything'])).toBe(true);
  });
  it('requires every word, ignoring case', () => {
    expect(matchesQuery('CONE sens', ['Spectral sensitivity', 'cone'])).toBe(true);
    expect(matchesQuery('cone zebra', ['Spectral sensitivity', 'cone'])).toBe(false);
  });
});
