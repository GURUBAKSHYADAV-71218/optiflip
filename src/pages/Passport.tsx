import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Notice from '../components/ui/Notice';
import Icon from '../components/ui/Icon';
import Swatch from '../components/color/Swatch';
import ImportPanel from '../components/passport/ImportPanel';
import { ANIMALS, getAnimal } from '../data/animals';
import { QUESTS } from '../data/quests';
import { usePassport } from '../hooks/usePassport';
import { clearPassport, exportPassportText, passportHasData, updatePassport } from '../lib/passport';
import { readStorage, STORAGE_KEYS } from '../lib/storage';
import { downloadBlob } from '../utils/canvas';
import { getModeInfo } from '../types/simulation';

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? 'unknown time' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function Passport() {
  const passport = usePassport();
  const [writeFailed, setWriteFailed] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [status, setStatus] = useState('');
  const hasData = passportHasData(passport);

  // If the Passport has content but nothing is in localStorage, the browser did not keep it.
  const notPersisted = useMemo(() => hasData && readStorage(STORAGE_KEYS.passport) === null, [hasData, passport]);

  const removePalette = (id: string, name: string) => {
    if (!updatePassport((p) => ({ ...p, savedPalettes: p.savedPalettes.filter((x) => x.id !== id) }))) setWriteFailed(true);
    setStatus(`Removed palette ${name}.`);
  };
  const removeFavourite = (id: string, name: string) => {
    if (!updatePassport((p) => ({ ...p, favouriteAnimals: p.favouriteAnimals.filter((x) => x !== id) }))) setWriteFailed(true);
    setStatus(`Removed ${name} from favourites.`);
  };
  const exportFile = () => {
    downloadBlob(new Blob([exportPassportText(passport)], { type: 'application/json' }), 'optiflip-vision-passport.json');
    setStatus('Passport file downloaded.');
  };
  const doClear = () => {
    clearPassport();
    setConfirmClear(false);
    setStatus('Everything in your Vision Passport was deleted from this browser.');
  };

  const modeInfo = getModeInfo(passport.preferences.mode as Parameters<typeof getModeInfo>[0]);
  const questEntries = Object.entries(passport.quest);

  return (
    <div>
      <PageHeader
        eyebrow="Vision Passport"
        title="What OptiFlip remembers on this device"
        intro="Your preferences, favourite animals, saved palettes and quest results. This page shows exactly what is stored, and lets you export, import or delete it."
      />

      <div className="mb-6 space-y-3">
        <Notice tone="info" title="Local-first, by design">
          <ul className="list-disc space-y-1 pl-5">
            <li>It is stored in this browser&apos;s localStorage on this device and is never uploaded.</li>
            <li>It is not synced to other devices or browsers. To move it, export a file and import it there.</li>
            <li>The browser may clear it (for example when you clear site data, or in some private windows).</li>
          </ul>
          {hasData ? <p className="mt-2">Last updated: {formatDateTime(passport.updatedAt)}.</p> : <p className="mt-2">Nothing has been saved yet.</p>}
        </Notice>
        {(writeFailed || notPersisted) && (
          <Notice tone="warn" title="Changes will not persist">
            This browser is blocking or has lost local storage, so what you see here lives only until you close or reload the page. Export a file if you want to keep it.
          </Notice>
        )}
      </div>

      <p role="status" aria-live="polite" className="mb-4 min-h-[1.25rem] text-sm font-semibold text-ink">
        {status}
      </p>

      {!hasData && (
        <section className="card mb-6 p-5 sm:p-6" aria-labelledby="empty-title">
          <h2 id="empty-title" className="text-xl text-brand">
            Your Passport is empty
          </h2>
          <p className="mt-2 text-muted">Items appear here only when you create them:</p>
          <ul className="mt-3 space-y-2 text-ink">
            <li>
              <Link to="/palette" className="text-brand underline underline-offset-4">
                Palette Explorer
              </Link>
              : save a palette.
            </li>
            <li>
              <Link to="/animal-vision" className="text-brand underline underline-offset-4">
                Animal Vision Lab
              </Link>
              : mark an animal as a favourite.
            </li>
            <li>
              <Link to="/vision-quest" className="text-brand underline underline-offset-4">
                Vision Quest
              </Link>
              : finish a quest to save your best score.
            </li>
          </ul>
        </section>
      )}

      <div className="grid gap-6">
        <section className="card p-5 sm:p-6" aria-labelledby="pref-title">
          <h2 id="pref-title" className="text-xl text-brand">
            Preferences
          </h2>
          <p className="mt-2 text-ink">
            Default simulation: <span className="font-semibold">{modeInfo.label}</span> at <span className="tabular font-semibold">{passport.preferences.severity}%</span>
          </p>
          <p className="mt-1 text-sm text-muted">
            These are the built-in defaults until you press &quot;Save as default&quot; in the{' '}
            <Link to="/human-vision" className="text-brand underline underline-offset-4">
              Human Vision Lab
            </Link>
            .
          </p>
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="fav-title">
          <h2 id="fav-title" className="text-xl text-brand">
            Favourite animals ({passport.favouriteAnimals.length})
          </h2>
          {passport.favouriteAnimals.length === 0 ? (
            <p className="mt-2 text-sm text-muted">None saved.</p>
          ) : (
            <ul className="mt-3 flex flex-wrap gap-2">
              {passport.favouriteAnimals.map((id) => {
                const name = getAnimal(id)?.name ?? id;
                return (
                  <li key={id} className="chip">
                    <span>{name}</span>
                    <button type="button" className="ml-2 inline-flex min-h-[2.75rem] min-w-[2.75rem] items-center justify-center rounded-full hover:bg-sage" aria-label={`Remove ${name} from favourites`} onClick={() => removeFavourite(id, name)}>
                      <Icon name="close" className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-3 text-xs text-muted">The catalogue has {ANIMALS.length} species.</p>
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="pal-title">
          <h2 id="pal-title" className="text-xl text-brand">
            Saved palettes ({passport.savedPalettes.length})
          </h2>
          {passport.savedPalettes.length === 0 ? (
            <p className="mt-2 text-sm text-muted">None saved.</p>
          ) : (
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {passport.savedPalettes.map((p) => (
                <li key={p.id} className="min-w-0 rounded-2xl border border-line bg-card p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{p.name}</p>
                      <p className="text-xs text-muted">Saved {formatDateTime(p.savedAt)}</p>
                    </div>
                    <button type="button" className="btn-ghost btn-sm shrink-0" aria-label={`Remove palette ${p.name}`} onClick={() => removePalette(p.id, p.name)}>
                      <Icon name="trash" className="h-4 w-4" /> Remove
                    </button>
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-2" aria-label={`Colors in ${p.name}`}>
                    {p.colors.map((hex, i) => (
                      <li key={`${hex}-${i}`} className="flex flex-col items-center gap-1">
                        <Swatch hex={hex} className="h-9 w-9" />
                        <span className="tabular text-[11px] text-muted">{hex}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="quest-title">
          <h2 id="quest-title" className="text-xl text-brand">
            Quest results ({questEntries.length})
          </h2>
          {questEntries.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No quest finished yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {questEntries.map(([id, r]) => (
                <li key={id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2 text-sm">
                  <span className="font-semibold text-ink">{QUESTS.find((q) => q.id === id)?.title ?? id}</span>
                  <span className="text-muted">
                    Best <span className="tabular font-semibold text-ink">{r.score} of {r.total}</span> · {formatDateTime(r.completedAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="data-title">
          <h2 id="data-title" className="text-xl text-brand">
            Export, import and delete
          </h2>

          <h3 className="mt-4 text-base text-brand">Export</h3>
          <p className="mt-1 text-sm text-muted">Downloads a versioned JSON file (schema version {passport.schemaVersion}) created in your browser.</p>
          <button type="button" className="btn-secondary mt-3" onClick={exportFile} disabled={!hasData}>
            <Icon name="download" className="h-4 w-4" /> Export Passport
          </button>
          {!hasData && <p className="mt-2 text-sm text-muted">There is nothing to export yet.</p>}

          <h3 className="mt-6 text-base text-brand">Import</h3>
          <div className="mt-2">
            <ImportPanel current={passport} onStorageFailed={() => setWriteFailed(true)} />
          </div>

          <h3 className="mt-6 text-base text-brand">Delete everything</h3>
          {!confirmClear ? (
            <button type="button" className="btn-secondary mt-3" onClick={() => setConfirmClear(true)} disabled={!hasData}>
              <Icon name="trash" className="h-4 w-4" /> Clear all
            </button>
          ) : (
            <div role="alertdialog" aria-labelledby="clear-q" className="mt-3 rounded-2xl border border-coral-dark/50 bg-coral/15 p-4">
              <p id="clear-q" className="font-semibold text-ink">
                Delete all {passport.savedPalettes.length} palettes, {passport.favouriteAnimals.length} favourites and {questEntries.length} quest results from this browser? This cannot be undone.
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <button type="button" className="btn-coral" onClick={doClear}>
                  Yes, delete everything
                </button>
                <button type="button" className="btn-secondary" onClick={() => setConfirmClear(false)}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
