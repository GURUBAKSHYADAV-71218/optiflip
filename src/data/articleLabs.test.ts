import { describe, expect, it } from 'vitest';
import { ARTICLE_LABS } from './articleLabs';
import { LEARN_ARTICLES } from './learn';
import { STUDY_ENTRIES } from './studyCatalogue';

const ROUTES = ['/human-vision', '/animal-vision', '/live', '/studio', '/accessibility', '/palette', '/contrast', '/vision-quest', '/performance', '/learn/study'];

describe('article lab links', () => {
  it('only reference existing articles', () => {
    const slugs = new Set(LEARN_ARTICLES.map((a) => a.slug));
    for (const slug of Object.keys(ARTICLE_LABS)) expect(slugs.has(slug)).toBe(true);
  });
  it('every article has at least one link, and every target exists', () => {
    const studyPaths = new Set(STUDY_ENTRIES.map((e) => e.path));
    for (const a of LEARN_ARTICLES) expect((ARTICLE_LABS[a.slug] ?? []).length).toBeGreaterThan(0);
    for (const links of Object.values(ARTICLE_LABS)) {
      for (const l of links) {
        const base = l.to.split('?')[0];
        expect(ROUTES.includes(base) || studyPaths.has(base)).toBe(true);
      }
    }
  });
});
