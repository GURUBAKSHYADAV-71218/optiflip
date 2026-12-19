import { NAV_ITEMS } from '../data/nav';
import { ANIMALS } from '../data/animals';
import { MODES } from '../types/simulation';
import { SCENES } from './scenes';
import { LEARN_ARTICLES, GLOSSARY } from '../data/learn';
import { HELP_FAQ } from '../data/help';

export type ResultKind = 'Tool' | 'Animal' | 'Vision type' | 'Scene' | 'Article' | 'Glossary' | 'Help';

export interface SearchEntry {
  kind: ResultKind;
  title: string;
  detail: string;
  to: string;
  /** Lower-case text that is matched against the query. */
  haystack: string;
}

function entry(kind: ResultKind, title: string, detail: string, to: string, extra = ''): SearchEntry {
  return { kind, title, detail, to, haystack: `${title} ${detail} ${extra}`.toLowerCase() };
}

/** Everything searchable, built once from the same data the pages use. */
export const SEARCH_INDEX: readonly SearchEntry[] = [
  ...NAV_ITEMS.filter((n) => n.path !== '/explore').map((n) => entry('Tool', n.label, n.blurb, n.path)),
  ...ANIMALS.map((a) => entry('Animal', a.name, `${a.scientific} · ${a.group} · Tier ${a.tier}`, `/animal-vision/${a.id}`, a.summary)),
  ...MODES.filter((m) => m.id !== 'normal').map((m) => entry('Vision type', m.label, m.summary, `/human-vision?tab=simulate`, `${m.category} ${m.cone}`)),
  ...SCENES.map((s) => entry('Scene', s.title, s.description, `/human-vision?tab=scenes&scene=${s.id}`, s.category)),
  ...LEARN_ARTICLES.map((a) => entry('Article', a.title, a.summary, `/learn/${a.slug}`, a.keywords.join(' '))),
  ...GLOSSARY.map((g) => entry('Glossary', g.term, g.definition, '/learn')),
  ...HELP_FAQ.map((f) => entry('Help', f.question, f.answer.slice(0, 140) + '…', '/help', f.keywords.join(' '))),
];

/** All words must appear somewhere in the entry; title hits rank first. */
export function searchEntries(query: string, kind: ResultKind | 'all' = 'all', index: readonly SearchEntry[] = SEARCH_INDEX): SearchEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return index
    .filter((e) => (kind === 'all' || e.kind === kind) && words.every((w) => e.haystack.includes(w)))
    .map((e) => ({ e, score: words.reduce((n, w) => n + (e.title.toLowerCase().includes(w) ? 2 : 0), 0) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.e);
}
