import { describe, expect, it } from 'vitest';
import { VIEWERS } from './viewers';
import { ANIMALS } from './animals';
import { STUDY_ENTRIES } from './studyCatalogue';

describe('side-by-side viewers', () => {
  it('offers an animal only if it has a cited preview', () => {
    const animals = VIEWERS.filter((v) => v.key.startsWith('animal:')).map((v) => v.key.slice(7));
    expect(animals.length).toBeGreaterThan(0);
    for (const id of animals) expect(ANIMALS.find((a) => a.id === id)?.preview).toBeTruthy();
    for (const a of ANIMALS.filter((x) => x.preview)) expect(animals).toContain(a.id);
  });
  it('has unique keys and valid study links', () => {
    const keys = VIEWERS.map((v) => v.key);
    expect(new Set(keys).size).toBe(keys.length);
    const paths = new Set(STUDY_ENTRIES.map((e) => e.path));
    for (const v of VIEWERS) if (v.studyTo) expect(paths.has(v.studyTo)).toBe(true);
  });
});
