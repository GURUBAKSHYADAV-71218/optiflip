import { useMemo, useState } from 'react';
import { GLOSSARY } from '../../data/learn';
import { matchesQuery } from './filter';

export default function Glossary() {
  const [query, setQuery] = useState('');
  const shown = useMemo(() => GLOSSARY.filter((g) => matchesQuery(query, [g.term, g.definition])), [query]);
  return (
    <section id="glossary" aria-labelledby="glossary-heading" className="card min-w-0 p-5 sm:p-6">
      <h2 id="glossary-heading" className="text-2xl text-brand">Glossary</h2>
      <p className="mt-1 text-muted">Short, precise definitions of the terms used across OptiFlip.</p>
      <div className="mt-4 max-w-md">
        <label htmlFor="glossary-filter" className="text-sm font-semibold text-ink">Filter glossary terms</label>
        <input id="glossary-filter" type="search" className="field mt-1.5" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="For example: cone, gamma" autoComplete="off" />
      </div>
      <p role="status" aria-live="polite" className="mt-3 text-sm text-muted">
        {shown.length === GLOSSARY.length ? `${GLOSSARY.length} terms` : `${shown.length} of ${GLOSSARY.length} terms match`}
      </p>
      {shown.length === 0 ? (
        <p className="mt-3 text-ink">No glossary term matches. Try a shorter word.</p>
      ) : (
        <dl className="mt-3 grid gap-x-8 gap-y-4 md:grid-cols-2">
          {shown.map((g) => (
            <div key={g.term} className="min-w-0">
              <dt className="font-semibold text-brand">{g.term}</dt>
              <dd className="mt-0.5 break-words text-sm leading-relaxed text-ink">{g.definition}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
