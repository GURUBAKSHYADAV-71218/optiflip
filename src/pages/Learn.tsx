import { Link, useParams } from 'react-router-dom';
import ArticleView from '../components/learn/ArticleView';
import Glossary from '../components/learn/Glossary';
import Icon from '../components/ui/Icon';
import PageHeader from '../components/ui/PageHeader';
import { ARTICLE_CATEGORIES, LEARN_ARTICLES } from '../data/learn';
import { STUDY_ENTRIES } from '../data/studyCatalogue';

export default function Learn() {
  const { slug } = useParams();

  if (slug) {
    const article = LEARN_ARTICLES.find((a) => a.slug === slug);
    if (!article) {
      return (
        <div>
          <PageHeader eyebrow="Learn" title="Article not found" intro="We could not find an article at that address. It may have been renamed, or the link may be mistyped." />
          <Link to="/learn" className="btn-primary">
            <Icon name="chevron-left" size={18} />
            Back to all articles
          </Link>
        </div>
      );
    }
    return <ArticleView article={article} />;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Learn"
        title="Learn how color vision works"
        intro="Plain-language guides on human and animal vision, how the simulations are built, and what the evidence does and does not support."
      />
      <Link to="/learn/study" className="card mb-8 flex items-center gap-4 p-5 hover:bg-sage">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest text-ivory"><Icon name="book" size={22} /></span>
        <span>
          <span className="block font-display text-lg font-semibold text-brand">Study every feature ({STUDY_ENTRIES.length} pages)</span>
          <span className="block text-sm text-muted">Each human vision type, every animal and every tool, with the science, limits and sources.</span>
        </span>
      </Link>
      <div className="space-y-10">
        {ARTICLE_CATEGORIES.map((category) => {
          const items = LEARN_ARTICLES.filter((a) => a.category === category);
          if (items.length === 0) return null;
          const headingId = `cat-${category.replace(/[^a-z]+/gi, '-').toLowerCase()}`;
          return (
            <section key={category} aria-labelledby={headingId}>
              <h2 id={headingId} className="text-2xl text-brand">{category}</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((a) => (
                  <li key={a.slug} className="min-w-0">
                    <Link to={`/learn/${a.slug}`} className="card flex h-full flex-col p-5 transition-colors hover:bg-sage">
                      <span className="text-xs font-bold uppercase tracking-wide text-muted">{a.readMinutes} min read</span>
                      <span className="mt-1 break-words font-serif text-lg font-semibold text-brand">{a.title}</span>
                      <span className="mt-2 text-sm leading-relaxed text-ink">{a.summary}</span>
                      <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-brand">
                        Read article <Icon name="arrow-right" size={16} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <Glossary />
      </div>
    </div>
  );
}
