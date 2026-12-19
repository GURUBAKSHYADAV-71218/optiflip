import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Icon from '../components/ui/Icon';
import Notice from '../components/ui/Notice';
import { StudyBody } from '../components/study/StudyPanel';
import { STUDY_ENTRIES, STUDY_GROUPS, entriesInGroup, getStudyEntry, type StudyEntry, type StudyGroup } from '../data/studyCatalogue';

function Hub() {
  const [q, setQ] = useState('');
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = useMemo(() => STUDY_ENTRIES.filter((e) => words.every((w) => `${e.topic.title} ${e.blurb} ${e.group}`.toLowerCase().includes(w))), [q]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <PageHeader
        eyebrow="Study"
        title="Study every feature"
        intro={`${STUDY_ENTRIES.length} study pages: each human vision type, each animal and each tool, with what it is, how it works, why it matters, examples, the science, the limits and the sources.`}
      />
      <div className="mb-6 max-w-xl">
        <label htmlFor="study-q" className="block text-sm font-semibold">Find a study page</label>
        <input id="study-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “deutan”, “dog” or “contrast”" className="field mt-1 w-full" autoComplete="off" />
        <p role="status" className="mt-1 text-sm text-muted">{visible.length} of {STUDY_ENTRIES.length} pages shown.</p>
      </div>
      {visible.length === 0 && <Notice title="No study pages match">Try fewer words.</Notice>}
      <div className="space-y-10">
        {STUDY_GROUPS.map((g) => {
          const items = visible.filter((e) => e.group === g.id);
          if (items.length === 0) return null;
          return (
            <section key={g.id} aria-labelledby={`g-${g.id}`}>
              <h2 id={`g-${g.id}`} className="text-2xl text-brand">{g.title}</h2>
              <p className="mt-1 max-w-3xl text-sm text-muted">{g.intro}</p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((e) => (
                  <li key={e.path}>
                    <Link to={e.path} className="card flex h-full flex-col p-4 hover:bg-sage">
                      <span className="font-display text-lg font-semibold text-brand">{e.topic.title}</span>
                      <span className="mt-1 text-sm text-muted">{e.blurb}</span>
                      <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-brand">Study <Icon name="arrow-right" size={16} /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <p className="mt-10 text-sm text-muted">
        Prefer long-form reading? See the <Link to="/learn" className="font-semibold text-brand underline underline-offset-4">Learn articles and glossary</Link>.
      </p>
    </>
  );
}

function Detail({ entry }: { entry: StudyEntry }) {
  const group = STUDY_GROUPS.find((g) => g.id === entry.group)!;
  const siblings = entriesInGroup(entry.group);
  const index = siblings.findIndex((e) => e.id === entry.id);
  const prev = index > 0 ? siblings[index - 1] : null;
  const next = index < siblings.length - 1 ? siblings[index + 1] : null;
  return (
    <article>
      <nav aria-label="Breadcrumb" className="mb-4 text-sm">
        <Link to="/learn" className="font-semibold text-brand underline underline-offset-4">Learn</Link> /{' '}
        <Link to="/learn/study" className="font-semibold text-brand underline underline-offset-4">Study</Link> / {group.title}
      </nav>
      <PageHeader eyebrow={group.title} title={entry.topic.title} intro={entry.blurb}>
        <Link to={entry.tryIt.to} className="btn-primary mt-4 inline-flex">{entry.tryIt.label}</Link>
      </PageHeader>
      <div className="card p-5 sm:p-6">
        <StudyBody topic={entry.topic} level="h2" />
      </div>

      <section className="mt-8" aria-labelledby="self-check">
        <h2 id="self-check" className="text-2xl text-brand">Check your understanding</h2>
        <p className="mt-1 text-sm text-muted">Think of an answer first, then reveal it.</p>
        <ul className="mt-3 space-y-2">
          {entry.selfCheck.map((c, i) => (
            <li key={`${i}-${c.q}`}>
              <details className="rounded-2xl border border-line bg-card px-4 py-2">
                <summary className="min-h-9 cursor-pointer font-semibold text-brand">{c.q}</summary>
                <p className="mt-2 pb-1 text-sm text-ink">{c.a}</p>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <nav aria-label="More study pages" className="mt-8 grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link to={prev.path} className="card min-w-0 p-4 hover:bg-sage"><span className="block text-xs font-bold uppercase tracking-wide text-muted">Previous</span><span className="block font-semibold text-brand">{prev.topic.title}</span></Link>
        ) : <span />}
        {next ? (
          <Link to={next.path} className="card min-w-0 p-4 text-right hover:bg-sage"><span className="block text-xs font-bold uppercase tracking-wide text-muted">Next</span><span className="block font-semibold text-brand">{next.topic.title}</span></Link>
        ) : <span />}
      </nav>
    </article>
  );
}

export default function Study() {
  const { group, id } = useParams();
  if (!group && !id) return <Hub />;
  const entry = getStudyEntry(group, id);
  if (!entry) {
    return (
      <>
        <PageHeader title="Study page not found" intro="There is no study page at that address." />
        <Link to="/learn/study" className="btn-primary">Browse all study pages</Link>
      </>
    );
  }
  return <Detail entry={entry} />;
}

export type { StudyGroup };
