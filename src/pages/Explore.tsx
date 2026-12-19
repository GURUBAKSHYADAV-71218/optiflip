import { Link, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Notice from '../components/ui/Notice';
import Icon from '../components/ui/Icon';
import { NAV_ITEMS } from '../data/nav';
import { searchEntries, type ResultKind } from '../utils/searchIndex';
import { cx } from '../utils/cx';

const KINDS: (ResultKind | 'all')[] = ['all', 'Tool', 'Animal', 'Vision type', 'Scene', 'Article', 'Glossary', 'Help'];

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const rawKind = params.get('type') ?? 'all';
  const kind = (KINDS as string[]).includes(rawKind) ? (rawKind as ResultKind | 'all') : 'all';
  const results = searchEntries(q, kind);

  const update = (next: { q?: string; type?: string }) => {
    const p = new URLSearchParams(params);
    if (next.q !== undefined) (next.q ? p.set('q', next.q) : p.delete('q'));
    if (next.type !== undefined) (next.type === 'all' ? p.delete('type') : p.set('type', next.type));
    setParams(p, { replace: true });
  };

  return (
    <>
      <PageHeader eyebrow="Explore" title="Find anything on OptiFlip" intro="Search tools, animals, vision types, scenes, articles, glossary terms and help answers. Search runs entirely in your browser." />
      <form role="search" onSubmit={(e) => e.preventDefault()} className="max-w-2xl">
        <label className="block text-sm font-semibold" htmlFor="explore-q">Search</label>
        <input id="explore-q" type="search" value={q} onChange={(e) => update({ q: e.target.value })} placeholder="Try “dog”, “contrast” or “camera”" className="field mt-1 w-full" autoComplete="off" />
      </form>
      <div role="group" aria-label="Filter by type" className="mt-4 flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => update({ type: k })} className={cx('min-h-9 rounded-full border px-3 text-sm font-semibold', kind === k ? 'border-forest bg-forest text-ivory' : 'border-line bg-card text-brand hover:border-forest')}>
            {k === 'all' ? 'Everything' : k}
          </button>
        ))}
      </div>

      {q.trim() === '' ? (
        <section className="mt-8" aria-labelledby="all-areas">
          <h2 id="all-areas" className="text-2xl text-brand">Everything on the platform</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {NAV_ITEMS.filter((n) => n.path !== '/explore').map((n) => (
              <li key={n.path}>
                <Link to={n.path} className="card flex h-full items-start gap-3 p-4 hover:shadow-lift">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage text-brand"><Icon name={n.icon} size={20} /></span>
                  <span><span className="block font-semibold text-brand">{n.label}</span><span className="block text-sm text-muted">{n.blurb}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="mt-6" aria-label="Results">
          <p role="status" className="text-sm text-muted">{results.length} {results.length === 1 ? 'result' : 'results'} for “{q}”.</p>
          {results.length === 0 ? (
            <Notice title="Nothing found" className="mt-3">Try fewer or different words, or choose “Everything” above.</Notice>
          ) : (
            <ul className="mt-3 space-y-3">
              {results.slice(0, 60).map((r) => (
                <li key={`${r.kind}-${r.to}-${r.title}`}>
                  <Link to={r.to} className="card block p-4 hover:shadow-lift">
                    <span className="eyebrow">{r.kind}</span>
                    <span className="mt-0.5 block font-display text-lg font-semibold text-brand">{r.title}</span>
                    <span className="block text-sm text-muted">{r.detail}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}
