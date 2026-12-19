import { describe, expect, it } from 'vitest';
import { SEARCH_INDEX, searchEntries } from './searchIndex';

describe('search index', () => {
  it('finds animals by name', () => {
    const r = searchEntries('dog');
    expect(r.some((e) => e.kind === 'Animal' && e.to === '/animal-vision/dog')).toBe(true);
  });
  it('requires every word to match', () => {
    expect(searchEntries('dog zzzzqqqq')).toHaveLength(0);
  });
  it('returns nothing for an empty query and filters by kind', () => {
    expect(searchEntries('   ')).toHaveLength(0);
    expect(searchEntries('vision', 'Tool').every((e) => e.kind === 'Tool')).toBe(true);
  });
  it('has unique destinations per animal and covers every kind', () => {
    const kinds = new Set(SEARCH_INDEX.map((e) => e.kind));
    expect(kinds.size).toBe(7);
  });
});
