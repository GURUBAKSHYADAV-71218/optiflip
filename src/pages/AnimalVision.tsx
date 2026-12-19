import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Notice from '../components/ui/Notice';
import TierBadge, { TIER_INFO, type Tier } from '../components/ui/TierBadge';
import AnimalTile from '../components/home/AnimalTile';
import SideBySide from '../components/animal/SideBySide';
import SensitivityChart from '../components/animal/SensitivityChart';
import CatchExplorer from '../components/animal/CatchExplorer';
import AnimalPreview from '../components/animal/AnimalPreview';
import AnimalGallery from '../components/animal/AnimalGallery';
import StudyPanel from '../components/study/StudyPanel';
import { animalStudy } from '../data/study';
import { ANIMALS, ANIMAL_GROUPS, getAnimal, type AnimalGroup } from '../data/animals';
import { usePassport } from '../hooks/usePassport';
import { updatePassport } from '../lib/passport';

function Catalogue() {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<AnimalGroup | 'all'>('all');
  const [tier, setTier] = useState<Tier | 'all'>('all');
  const passport = usePassport();
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ANIMALS.filter((a) => (group === 'all' || a.group === group) && (tier === 'all' || a.tier === tier) && (!q || `${a.name} ${a.scientific} ${a.group}`.toLowerCase().includes(q)));
  }, [query, group, tier]);

  return (
    <>
      <PageHeader eyebrow="Animal Vision Lab" title="How other animals see" intro={`${ANIMALS.length} species, each with an evidence tier. Image previews appear only where the cited receptor data supports one.`} />
      <div className="mb-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <label className="block text-sm font-semibold">
          Search animals
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name or scientific name" className="field mt-1 w-full" />
        </label>
        <label className="block text-sm font-semibold">
          Group
          <select value={group} onChange={(e) => setGroup(e.target.value as AnimalGroup | 'all')} className="field mt-1 w-full">
            <option value="all">All groups</option>
            {ANIMAL_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Evidence tier
          <select value={tier} onChange={(e) => setTier(e.target.value as Tier | 'all')} className="field mt-1 w-full">
            <option value="all">All tiers</option>
            {(['A', 'B', 'C'] as Tier[]).map((t) => <option key={t} value={t}>{TIER_INFO[t].name}</option>)}
          </select>
        </label>
      </div>
      <SideBySide />
      <details className="mb-6 rounded-2xl border border-line bg-card p-4 text-sm">
        <summary className="cursor-pointer font-semibold text-brand">What the evidence tiers mean</summary>
        <ul className="mt-2 space-y-2">
          {(['A', 'B', 'C'] as Tier[]).map((t) => <li key={t}><TierBadge tier={t} /> <span className="ml-1">{TIER_INFO[t].blurb}</span></li>)}
        </ul>
      </details>
      <p role="status" className="mb-3 text-sm text-muted">{list.length} of {ANIMALS.length} animals shown.</p>
      {list.length === 0 ? (
        <Notice title="No animals match">Try a different name, or clear the filters.</Notice>
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {list.map((a) => (
            <li key={a.id} className="relative">
              <AnimalTile animal={a} />
              {passport.favouriteAnimals.includes(a.id) && <span className="absolute right-2 top-2 rounded-full bg-saffron px-2 py-0.5 text-xs font-bold text-on-accent">Saved</span>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Profile({ id }: { id: string }) {
  const animal = getAnimal(id);
  const passport = usePassport();
  if (!animal) {
    return (
      <>
        <PageHeader title="Animal not found" intro="That animal is not in the catalogue." />
        <Link to="/animal-vision" className="btn-primary">Back to all animals</Link>
      </>
    );
  }
  const fav = passport.favouriteAnimals.includes(animal.id);
  const toggle = () =>
    updatePassport((p) => ({ ...p, favouriteAnimals: fav ? p.favouriteAnimals.filter((x) => x !== animal.id) : [...p.favouriteAnimals, animal.id].slice(0, 60) }));
  const numeric = animal.receptors.filter((r) => r.peakNm !== null);
  const peakless = animal.receptors.filter((r) => r.peakNm === null);

  return (
    <article className="space-y-8">
      <nav aria-label="Breadcrumb" className="text-sm"><Link to="/animal-vision" className="font-semibold text-brand underline underline-offset-2">All animals</Link> / {animal.name}</nav>
      <header className="max-w-3xl">
        <p className="eyebrow">{animal.group}</p>
        <h1 className="mt-1 text-4xl text-brand">{animal.name}</h1>
        <p className="italic text-muted">{animal.scientific}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <TierBadge tier={animal.tier} />
          <button type="button" aria-pressed={fav} onClick={toggle} className="btn-secondary">{fav ? 'Saved to Vision Passport' : 'Save to Vision Passport'}</button>
        </div>
        <p className="mt-4 text-lg leading-relaxed">{animal.summary}</p>
        <p className="mt-2 text-sm text-muted">{TIER_INFO[animal.tier].blurb}</p>
      </header>

      <AnimalGallery animal={animal} />

      <StudyPanel topic={animalStudy(animal)} label="Study this animal" />

      <section aria-labelledby="preview" className="card p-5">
        <h2 id="preview" className="text-2xl text-brand">How it sees</h2>
        <div className="mt-3"><AnimalPreview animal={animal} /></div>
      </section>

      {numeric.length > 0 && (
        <section aria-labelledby="receptors" className="grid gap-6 lg:grid-cols-2">
          <div className="card p-5">
            <h2 id="receptors" className="text-2xl text-brand">Receptor sensitivity</h2>
            <div className="mt-3"><SensitivityChart receptors={animal.receptors} name={animal.name} /></div>
          </div>
          {numeric.length >= 2 && animal.tier !== 'C' && (
            <div className="card p-5">
              <h2 className="text-2xl text-brand">Receptor-catch explorer</h2>
              <div className="mt-3"><CatchExplorer receptors={animal.receptors} /></div>
            </div>
          )}
        </section>
      )}
      {peakless.length > 0 && <p className="text-sm text-muted">Receptors listed without a numeric peak: {peakless.map((r) => r.label).join(', ')}.</p>}

      <section aria-labelledby="notes" className="grid gap-4 md:grid-cols-3">
        <h2 id="notes" className="sr-only">Notes</h2>
        <div className="card p-4"><h3 className="text-lg text-brand">Ultraviolet</h3><p className="mt-1 text-sm">{animal.uv}</p></div>
        <div className="card p-4"><h3 className="text-lg text-brand">Acuity and light</h3><p className="mt-1 text-sm">{animal.acuityAndLight}</p></div>
        <div className="card p-4"><h3 className="text-lg text-brand">What is uncertain</h3><p className="mt-1 text-sm">{animal.uncertainty}</p></div>
      </section>

      <section aria-labelledby="sources">
        <h2 id="sources" className="text-2xl text-brand">Sources</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-6 text-sm">
          {animal.sources.map((s) => (
            <li key={s.url}>{s.authors} ({s.year}). {s.title}. <em>{s.venue}</em>. <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">Open source</a></li>
          ))}
        </ol>
      </section>
    </article>
  );
}

export default function AnimalVision() {
  const { id } = useParams();
  return id ? <Profile id={id} /> : <Catalogue />;
}
