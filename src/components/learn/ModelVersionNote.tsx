import { MODEL_CHANGELOG, MODEL_VERSION } from '../../data/modelVersion';

/** Shows which version of the model data produced the results, with its history. */
export default function ModelVersionNote() {
  return (
    <section className="mt-8" aria-labelledby="model-version">
      <h2 id="model-version" className="text-2xl text-brand">Model data version {MODEL_VERSION}</h2>
      <p className="mt-1 text-sm text-muted">Any change to a matrix, receptor peak or threshold that alters a result is recorded here.</p>
      <ol className="mt-3 space-y-3">
        {MODEL_CHANGELOG.map((c) => (
          <li key={c.version} className="rounded-2xl border border-line bg-card p-4">
            <p className="font-semibold text-brand">{c.version} <span className="font-normal text-muted">· {c.date}</span></p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
              {c.changes.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
