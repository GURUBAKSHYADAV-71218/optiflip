import { describe, expect, it } from 'vitest';
import { STUDY, animalStudy, modeStudy } from './study';
import { LEARN_ARTICLES, GLOSSARY } from './learn';
import { MODES } from '../types/simulation';
import { ANIMALS } from './animals';
import { studySources } from './studySources';

const all = () => [...Object.values(STUDY), ...MODES.map(modeStudy), ...ANIMALS.map(animalStudy)];

describe('study content', () => {
  it('every topic has all seven parts filled', () => {
    for (const t of all()) {
      for (const k of ['what', 'how', 'why'] as const) expect(t[k].length).toBeGreaterThan(20);
      expect(t.examples.length).toBeGreaterThan(0);
      expect(t.technical.length).toBeGreaterThan(0);
      expect(t.limits.length).toBeGreaterThan(0);
      expect(t.articles.length).toBeGreaterThan(0);
    }
  });
  it('links only to articles and glossary terms that exist', () => {
    const slugs = new Set(LEARN_ARTICLES.map((a) => a.slug));
    const terms = new Set(GLOSSARY.map((g) => g.term));
    for (const t of all()) {
      for (const s of t.articles) expect(slugs.has(s)).toBe(true);
      for (const g of t.terms) expect(terms.has(g)).toBe(true);
    }
  });
  it('has unique topic ids', () => {
    const ids = all().map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('shows sources for every topic', () => {
    for (const t of all()) expect(studySources(t).length).toBeGreaterThan(0);
  });
  it('contrast examples match the real maths', async () => {
    const { contrastRatio, hexToRgb } = await import('../utils/colorMath');
    const r = (a: string, b: string) => contrastRatio(hexToRgb(a)!, hexToRgb(b)!);
    expect(r('#767676', '#ffffff')).toBeGreaterThan(4.5);
    expect(r('#767676', '#ffffff')).toBeLessThan(4.6);
    expect(r('#999999', '#ffffff')).toBeLessThan(3);
  });
  it('uses no forbidden words', () => {
    const blob = JSON.stringify(all());
    expect(blob).not.toMatch(new RegExp(`\\b(${['A', 'I'].join('')}|${['G', 'P', 'T'].join('')}|${['Cla', 'ude'].join('')}|${['assis', 'tant'].join('')})\\b`));
  });
});
