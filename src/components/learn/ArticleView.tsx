import { Link } from 'react-router-dom';
import Icon from '../ui/Icon';
import PageHeader from '../ui/PageHeader';
import { LEARN_ARTICLES, type Article } from '../../data/learn';
import EvidenceTable from './EvidenceTable';
import SourceList from './SourceList';
import ModelVersionNote from './ModelVersionNote';
import { ARTICLE_LABS } from '../../data/articleLabs';

export default function ArticleView({ article }: { article: Article }) {
  const index = LEARN_ARTICLES.findIndex((a) => a.slug === article.slug);
  const prev = index > 0 ? LEARN_ARTICLES[index - 1] : null;
  const next = index >= 0 && index < LEARN_ARTICLES.length - 1 ? LEARN_ARTICLES[index + 1] : null;
  const isEvidence = article.slug === 'evidence-and-science';

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-4 text-sm">
        <ol className="flex flex-wrap items-center gap-1.5 text-muted">
          <li>
            <Link to="/learn" className="inline-flex min-h-11 items-center text-brand underline underline-offset-4">Learn</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="min-w-0 break-words text-ink">{article.title}</li>
        </ol>
      </nav>
      <PageHeader eyebrow={`${article.category} · ${article.readMinutes} min read`} title={article.title} intro={article.summary} />
      <article className="card min-w-0 p-5 sm:p-8">
        <div className="prose-lab text-ink">
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((p, i) => (
                <p key={i} className="break-words">{p}</p>
              ))}
              {section.bullets && (
                <ul>
                  {section.bullets.map((b, i) => (
                    <li key={i} className="break-words">{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
        {isEvidence && (
          <section className="mt-8">
            <h2 className="text-2xl text-brand">Every model, its source and its limit</h2>
            <div className="mt-3">
              <EvidenceTable />
            </div>
          </section>
        )}
        {isEvidence && <ModelVersionNote />}
        {(ARTICLE_LABS[article.slug] ?? []).length > 0 && (
          <section className="mt-8" aria-labelledby="try-heading">
            <h2 id="try-heading" className="text-xl text-brand">Try it</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {(ARTICLE_LABS[article.slug] ?? []).map((t) => (
                <li key={t.to}>
                  <Link to={t.to} className="inline-flex min-h-10 items-center rounded-full border border-forest px-4 text-sm font-semibold text-brand hover:bg-sage">{t.label}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="mt-10 border-t border-line pt-6" aria-labelledby="sources-heading">
          <h2 id="sources-heading" className="text-xl text-brand">Sources</h2>
          <div className="mt-3">
            <SourceList sources={article.sources} />
          </div>
        </section>
      </article>
      <nav aria-label="More articles" className="mt-6 grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link to={`/learn/${prev.slug}`} className="card flex min-w-0 items-center gap-3 p-4 hover:bg-sage">
            <Icon name="chevron-left" className="shrink-0 text-brand" />
            <span className="min-w-0"><span className="block text-xs font-bold uppercase tracking-wide text-muted">Previous</span><span className="block break-words font-semibold text-brand">{prev.title}</span></span>
          </Link>
        ) : <span />}
        {next && (
          <Link to={`/learn/${next.slug}`} className="card flex min-w-0 items-center justify-between gap-3 p-4 hover:bg-sage sm:text-right">
            <span className="min-w-0"><span className="block text-xs font-bold uppercase tracking-wide text-muted">Next</span><span className="block break-words font-semibold text-brand">{next.title}</span></span>
            <Icon name="chevron-right" className="shrink-0 text-brand" />
          </Link>
        )}
      </nav>
    </div>
  );
}
