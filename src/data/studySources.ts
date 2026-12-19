import { LEARN_ARTICLES, type Source } from './learn';
import type { StudyTopic } from './study';

/** Sources from the linked Learn articles plus the topic's own, de-duplicated. */
export function studySources(topic: StudyTopic): Source[] {
  const out: Source[] = [...(topic.sources ?? [])];
  for (const slug of topic.articles) {
    const article = LEARN_ARTICLES.find((a) => a.slug === slug);
    for (const s of article?.sources ?? []) if (!out.some((o) => o.title === s.title && o.year === s.year)) out.push(s);
  }
  return out.slice(0, 8);
}
