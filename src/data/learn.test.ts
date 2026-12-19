import { describe, it, expect } from 'vitest';
import { ARTICLE_CATEGORIES, EVIDENCE_ROWS, GLOSSARY, LEARN_ARTICLES } from './learn';
import { HELP_FAQ, SHORTCUTS } from './help';

function words(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

describe('learn articles', () => {
  it('has the required articles', () => {
    const slugs = LEARN_ARTICLES.map((a) => a.slug);
    for (const slug of [
      'what-is-colour-vision',
      'types-of-colour-vision-deficiency',
      'how-the-simulation-works',
      'designing-for-colour-vision-differences',
      'wcag-contrast-explained',
      'how-animals-see',
      'evidence-and-science',
    ]) {
      expect(slugs).toContain(slug);
    }
  });
  it('has unique, url-safe slugs', () => {
    const slugs = LEARN_ARTICLES.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9-]+$/);
  });
  it('gives every article a known category, content and at least one source', () => {
    for (const a of LEARN_ARTICLES) {
      expect(ARTICLE_CATEGORIES).toContain(a.category);
      expect(a.title.length).toBeGreaterThan(0);
      expect(a.summary.length).toBeGreaterThan(0);
      expect(a.readMinutes).toBeGreaterThan(0);
      expect(a.sections.length).toBeGreaterThan(2);
      expect(a.sources.length).toBeGreaterThanOrEqual(1);
      for (const s of a.sections) {
        expect(s.heading.length).toBeGreaterThan(0);
        expect(s.paragraphs.length + (s.bullets?.length ?? 0)).toBeGreaterThan(0);
      }
    }
  });
  it('keeps articles substantive (at least 400 words)', () => {
    for (const a of LEARN_ARTICLES) {
      const text = a.sections.map((s) => [s.heading, ...s.paragraphs, ...(s.bullets ?? [])].join(' ')).join(' ');
      expect(words(text)).toBeGreaterThanOrEqual(400);
    }
  });
  it('fully describes every source', () => {
    for (const a of LEARN_ARTICLES) {
      for (const s of a.sources) {
        expect(s.authors.length).toBeGreaterThan(0);
        expect(s.title.length).toBeGreaterThan(0);
        expect(s.venue.length).toBeGreaterThan(0);
        expect(s.year).toBeGreaterThan(1900);
        if (s.url) expect(s.url).toMatch(/^https:\/\//);
      }
    }
  });
  it('does not use the reserved words', () => {
    const blob = JSON.stringify([LEARN_ARTICLES, GLOSSARY, HELP_FAQ, SHORTCUTS]);
    expect(blob).not.toMatch(new RegExp(`\\b(${['A', 'I'].join('')}|${['G', 'P', 'T'].join('')}|${['Cla', 'ude'].join('')}|${['assis', 'tant'].join('')})\\b`));
  });
  it('lists evidence rows with a limitation each', () => {
    expect(EVIDENCE_ROWS.length).toBeGreaterThan(5);
    for (const r of EVIDENCE_ROWS) expect(r.limitation.length).toBeGreaterThan(10);
  });
});

describe('glossary', () => {
  it('has at least 20 unique terms with definitions', () => {
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(20);
    const terms = GLOSSARY.map((g) => g.term.toLowerCase());
    expect(new Set(terms).size).toBe(terms.length);
    for (const g of GLOSSARY) expect(g.definition.length).toBeGreaterThan(15);
  });
});

describe('help data', () => {
  it('has at least 15 FAQ items with unique ids', () => {
    expect(HELP_FAQ.length).toBeGreaterThanOrEqual(15);
    const ids = HELP_FAQ.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const f of HELP_FAQ) {
      expect(f.question.length).toBeGreaterThan(0);
      expect(f.answer.length).toBeGreaterThan(0);
      expect(f.keywords.length).toBeGreaterThan(0);
    }
  });
  it('has non-empty shortcuts', () => {
    expect(SHORTCUTS.length).toBeGreaterThan(0);
    for (const s of SHORTCUTS) {
      expect(s.keys.length).toBeGreaterThan(0);
      expect(s.action.length).toBeGreaterThan(0);
      expect(s.where.length).toBeGreaterThan(0);
    }
  });
});
