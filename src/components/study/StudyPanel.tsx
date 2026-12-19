import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../ui/Icon';
import SourceList from '../learn/SourceList';
import { GLOSSARY, LEARN_ARTICLES } from '../../data/learn';
import { studySources } from '../../data/studySources';
import type { StudyTopic } from '../../data/study';
import { studyPathForTopic } from '../../data/studyCatalogue';

function Block({ n, title, level, children }: { n: number; title: string; level: 'h2' | 'h4'; children: ReactNode }) {
  const Heading = level;
  return (
    <section className="min-w-0">
      <Heading className="font-display text-base font-semibold text-brand">
        {n}. {title}
      </Heading>
      <div className="mt-1 space-y-1.5 text-sm leading-relaxed text-ink">{children}</div>
    </section>
  );
}

/** The seven study parts, shared by the inline panel and the full study page. */
export function StudyBody({ topic, level = 'h4' }: { topic: StudyTopic; level?: 'h2' | 'h4' }) {
  const articles = topic.articles.map((slug) => LEARN_ARTICLES.find((a) => a.slug === slug)).filter((a): a is NonNullable<typeof a> => !!a);
  const terms = topic.terms.map((t) => GLOSSARY.find((g) => g.term === t)).filter((g): g is NonNullable<typeof g> => !!g);
  const sources = studySources(topic);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Block level={level} n={1} title="What is it?"><p>{topic.what}</p></Block>
      <Block level={level} n={2} title="How does it work?"><p>{topic.how}</p></Block>
      <Block level={level} n={3} title="Why does it matter?"><p>{topic.why}</p></Block>
      <Block level={level} n={4} title="Practical examples">
        <ul className="list-disc space-y-1 pl-5">{topic.examples.map((e, i) => <li key={`${i}-${e.slice(0, 24)}`}>{e}</li>)}</ul>
      </Block>
      <Block level={level} n={5} title="Scientific or technical explanation">
        <ul className="list-disc space-y-1 pl-5">{topic.technical.map((e, i) => <li key={`${i}-${e.slice(0, 24)}`}>{e}</li>)}</ul>
      </Block>
      <Block level={level} n={6} title="Limitations and uncertainty">
        <ul className="list-disc space-y-1 pl-5">{topic.limits.map((e, i) => <li key={`${i}-${e.slice(0, 24)}`}>{e}</li>)}</ul>
      </Block>
      <div className="md:col-span-2">
        <Block level={level} n={7} title="References and further reading">
          {terms.length > 0 && (
            <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
              {terms.map((g) => (
                <div key={g.term}>
                  <dt className="inline font-semibold">{g.term}: </dt>
                  <dd className="inline text-muted">{g.definition}</dd>
                </div>
              ))}
            </dl>
          )}
          {articles.length > 0 && (
            <p>
              Read more in Learn:{' '}
              {articles.map((a, i) => (
                <span key={a.slug}>
                  {i > 0 && ', '}
                  <Link to={`/learn/${a.slug}`} className="font-semibold text-brand underline underline-offset-4">{a.title}</Link>
                </span>
              ))}
              .
            </p>
          )}
          {sources.length > 0 && <SourceList sources={sources} />}
        </Block>
      </div>
    </div>
  );
}

/** Consistent "Study this" disclosure: what, how, why, examples, technical detail, limits and references. */
export default function StudyPanel({ topic, label = 'Study this', defaultOpen = false }: { topic: StudyTopic; label?: string; defaultOpen?: boolean }) {
  const fullPath = studyPathForTopic(topic.id);
  return (
    <details open={defaultOpen} className="group rounded-2xl border border-line bg-card shadow-soft" data-study={topic.id}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-2xl px-4 py-2 font-semibold text-brand hover:bg-sage">
        <Icon name="book" size={18} />
        <span>
          {label}: {topic.title}
        </span>
        <span aria-hidden="true" className="ml-auto text-xs text-muted group-open:hidden">Show</span>
        <span aria-hidden="true" className="ml-auto hidden text-xs text-muted group-open:inline">Hide</span>
      </summary>
      <div className="border-t border-line px-4 py-4">
        <StudyBody topic={topic} />
        {fullPath && (
          <p className="mt-4 text-sm">
            <Link to={fullPath} className="font-semibold text-brand underline underline-offset-4">Open the full study page</Link>, with a self-check and related topics.
          </p>
        )}
      </div>
    </details>
  );
}
