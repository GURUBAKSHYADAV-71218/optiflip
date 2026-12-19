import { Link } from 'react-router-dom';
import Icon, { type IconName } from '../components/ui/Icon';
import Photo from '../components/ui/Photo';
import SameScene from '../components/home/SameScene';
import ScenicArt from '../components/layout/ScenicArt';
import EyeMark from '../components/ui/EyeMark';
import { ANIMALS, FEATURED_IDS, getAnimal, type Animal } from '../data/animals';
import { FEATURE_FOCUS } from '../data/homeFocus';
import { animalPhotoPosition, animalPhotoUrl, scenePhotoUrl } from '../data/images';
import { GROUP_ICON } from '../components/home/AnimalTile';
import { MODES } from '../types/simulation';
import { SCENES } from '../utils/scenes';
import { usePassport } from '../hooks/usePassport';
import { BRAND } from '../data/nav';

const FEATURED = FEATURED_IDS.map((id) => getAnimal(id)).filter((a): a is Animal => !!a);
const SHORT_NAME: Record<string, string> = { deer: 'Deer', cat: 'Cat', eagle: 'Eagle' };
const HUMAN_MODES = MODES.length - 1; // excludes the "normal" reference

const FEATURES: { to: string; icon: IconName; title: string; stat: string; photo: string; alt: string; pos?: string; tone: string; text: string }[] = [
  { to: '/human-vision', icon: 'eye', title: 'Human Vision Lab', stat: `${HUMAN_MODES} types`, photo: 'eye-human', alt: 'Close-up of a human eye', tone: 'from-[#E4F1E4] to-[#F3F8EC] text-[#1d5b3f]', text: 'Explore colour-vision conditions and accessibility tools.' },
  { to: '/animal-vision', icon: 'paw', title: 'Animal Vision Lab', stat: `${ANIMALS.length} animals`, photo: 'eye-tiger', alt: 'Close-up of a tiger eye', pos: '50% 38%', tone: 'from-[#FBE6CF] to-[#FFF3E2] text-[#B8651B]', text: 'Discover how different animals see the world.' },
  { to: '/studio', icon: 'sliders', title: 'Interactive Tools', stat: 'Explore', photo: 'butterfly-blue', alt: 'A blue butterfly on a leaf', pos: '50% 30%', tone: 'from-[#E7E3FA] to-[#F4F1FF] text-[#4B4CA0]', text: 'Image studio, comparison, palette, scenes and more.' },
  { to: '/learn', icon: 'book', title: 'Learn & Explore', stat: 'Educational content', photo: 'mountains-peaks', alt: 'Mountain peaks at sunrise', tone: 'from-[#F9E1E6] to-[#FFF0F2] text-[#A3345A]', text: 'Understand the science behind vision and perception.' },
  { to: '/screening', icon: 'flag', title: 'Coming Soon', stat: 'Stay tuned', photo: 'valley-forest', alt: 'A forested mountain valley', tone: 'from-[#FBF0C8] to-[#FFF9E1] text-[#9A6B0B]', text: 'A guided colour-vision screening is planned. Not offered yet.' },
];

const TOOLS: { to: string; icon: IconName; title: string; tint: string }[] = [
  { to: '/live?start=1', icon: 'camera', title: 'Live Camera', tint: 'bg-[#E3E8FA] text-[#3F4EA6]' },
  { to: '/studio', icon: 'image', title: 'Image Studio', tint: 'bg-[#FBE7C4] text-[#B8741B]' },
  { to: '/human-vision?tab=compare', icon: 'layers', title: 'Compare', tint: 'bg-[#DDF0E4] text-[#237A4F]' },
  { to: '/palette', icon: 'palette', title: 'Palette Explorer', tint: 'bg-[#F9DDE6] text-[#B03A63]' },
  { to: '/contrast', icon: 'contrast', title: 'Contrast Checker', tint: 'bg-[#E2E7F4] text-[#2F3F7E]' },
  { to: '/vision-quest', icon: 'trophy', title: 'Vision Quest', tint: 'bg-[#E7E2FA] text-[#5B45B0]' },
];

export default function Home() {
  const { displayName } = usePassport().preferences;
  const stats: { icon: IconName; n: number; label: string }[] = [
    { icon: 'paw', n: ANIMALS.length, label: 'Animals' },
    { icon: 'camera', n: HUMAN_MODES, label: 'Human Vision Modes' },
    { icon: 'shield', n: 3, label: 'Accessibility Tools' },
    { icon: 'sparkles', n: SCENES.length, label: 'Built-in Scenes' },
  ];

  return (
    <div className="space-y-5">
      <section aria-labelledby="hero-title" className="relative isolate min-h-[24rem] overflow-hidden rounded-[1.75rem] text-ivory shadow-lift">
        <div className="absolute inset-0 bg-deep" aria-hidden="true">
          <ScenicArt className="h-full w-full opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1c4a33] via-[#2a6040] to-[#3b7a4c]" />
          <Photo src={scenePhotoUrl('hero-tiger')} alt="" eager bare className="absolute inset-y-0 right-0 h-full w-full opacity-70 lg:w-[64%] lg:opacity-100 hero-fade" position="50% 22%" />
          <div className="absolute inset-0 bg-gradient-to-r from-deep/70 via-deep/20 to-transparent lg:from-deep/30 lg:via-transparent" />
        </div>
        <div className="relative grid gap-6 px-6 pb-8 pt-10 sm:px-10 lg:min-h-[24rem] lg:grid-cols-[minmax(0,1fr)] lg:pt-28">
          <div className="max-w-xl">
            <p className="inline-flex rounded-full border border-ivory/50 bg-deep/40 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] backdrop-blur">Welcome to OptiFlip</p>
            <h1 id="hero-title" className="mt-3 text-5xl font-semibold leading-[1.02] text-ivory sm:text-6xl">
              One World.
              <br />
              <em className="text-saffron">Different Eyes.</em>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/95 sm:text-base">
              Explore how humans and animals see the world — from colour vision to ultraviolet, low light and beyond.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/explore" className="btn-primary !bg-gradient-to-r !from-forest !to-saffron !text-ivory shadow-soft hover:brightness-110">
                Start Exploring <Icon name="arrow-right" size={17} />
              </Link>
              <Link to="/learn" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ivory/70 bg-deep/30 px-5 font-semibold text-ivory backdrop-blur hover:bg-ivory/20">
                <Icon name="book" size={17} /> How it works
              </Link>
            </div>
          </div>
        </div>
        <p aria-hidden="true" className="absolute bottom-8 right-[17rem] z-10 hidden -rotate-6 whitespace-nowrap text-right font-hand text-3xl leading-[1.05] text-ivory drop-shadow lg:block">
          Same world.
          <br />
          Different perspectives.
        </p>
        <aside aria-label="Welcome" className="relative mx-6 mb-6 rounded-2xl bg-card/95 p-4 text-ink shadow-soft sm:mx-10 lg:absolute lg:bottom-5 lg:right-5 lg:m-0 lg:w-56">
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage text-brand">
              <Icon name="leaf" size={20} />
            </span>
            <div>
              <p className="font-display text-base font-semibold leading-tight text-brand">Welcome back, {displayName || 'Explorer'}!</p>
              <p className="mt-0.5 text-xs text-muted">Continue your journey or try something new.</p>
            </div>
          </div>
          <Link to="/passport" className="btn-primary mt-3 min-h-9 w-full px-3 py-1 text-sm">
            {displayName ? 'Vision Passport' : 'Guest Mode'} <Icon name="arrow-right" size={15} />
          </Link>
        </aside>
      </section>

      <section aria-label="Platform areas">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURES.map((f) => (
            <li key={f.to}>
              <Link to={f.to} className="group block h-full transition-transform hover:-translate-y-0.5">
                <Photo src={scenePhotoUrl(f.photo)} alt={f.alt} position={f.pos} className="h-28 w-full rounded-2xl" fallback={<Icon name={f.icon} size={40} />} />
                <div className={`relative -mt-8 h-[calc(100%-5rem)] rounded-2xl bg-gradient-to-br p-4 shadow-soft ${f.tone}`}>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/70"><Icon name={f.icon} size={21} /></span>
                    <p className="font-display text-lg font-semibold leading-tight">{f.title}</p>
                  </div>
                  <p className="mt-2 text-sm text-ink/75">{f.text}</p>
                  <p className="mt-2 inline-flex items-center gap-1 text-xs font-bold">{f.stat} <Icon name="arrow-right" size={13} /></p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <section aria-labelledby="featured" className="card p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-sage text-brand"><Icon name="paw" size={21} /></span>
              <div>
                <h2 id="featured" className="font-display text-xl font-semibold text-brand">Featured Animal Experiences</h2>
                <p className="text-xs text-muted">Explore how {ANIMALS.length} amazing animals see the world.</p>
              </div>
            </div>
            <Link to="/animal-vision" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">View All Animals <Icon name="arrow-right" size={14} /></Link>
          </div>
          <ul className="mt-4 grid grid-cols-3 gap-3 md:grid-cols-4 xl:grid-cols-7">
            {FEATURED.map((a) => {
              const focus = FEATURE_FOCUS[a.id];
              return (
                <li key={a.id}>
                  <Link to={`/animal-vision/${a.id}`} className="group block">
                    <Photo src={animalPhotoUrl(a.id, 1)} alt={a.name} position={animalPhotoPosition(a.id)} className="aspect-[4/5] w-full rounded-xl shadow-soft transition-transform group-hover:scale-[1.03]" fallback={<Icon name={GROUP_ICON[a.group]} size={34} />} />
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-ink">
                      <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: focus?.dot ?? '#7E9B7A' }} />
                      <span className="truncate">{SHORT_NAME[a.id] ?? a.name}</span>
                    </p>
                    <p className="text-[11px] text-muted">{focus?.text ?? a.group}</p>
                  </Link>
                </li>
              );
            })}
            <li>
              <Link to="/animal-vision" className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-xl bg-gradient-to-b from-[#8E5BC8] via-[#E2578F] to-[#F29C3C] p-2 text-center text-white shadow-soft hover:brightness-110">
                <Icon name="paw" size={24} />
                <span className="mt-1 font-display text-xl font-semibold">+{ANIMALS.length - FEATURED.length}</span>
                <span className="text-xs font-semibold">more</span>
                <span className="text-[10px] opacity-90">Explore all animals</span>
              </Link>
            </li>
          </ul>
        </section>

        <section aria-labelledby="tools" className="card p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-sage text-brand"><Icon name="palette" size={21} /></span>
            <div>
              <h2 id="tools" className="font-display text-xl font-semibold text-brand">Quick Tools</h2>
              <p className="text-xs text-muted">Jump into your favourite features.</p>
            </div>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2.5">
            {TOOLS.map((t) => (
              <li key={t.to}>
                <Link to={t.to} className="flex min-h-12 items-center gap-2.5 rounded-xl border border-line bg-card px-2.5 py-2 text-sm font-semibold text-ink shadow-soft hover:border-forest">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${t.tint}`}><Icon name={t.icon} size={17} /></span>
                  <span className="leading-tight">{t.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <SameScene />

      <section aria-label="Platform at a glance" className="relative isolate overflow-hidden rounded-[1.75rem] border border-line bg-sage/60 px-5 py-7">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <ScenicArt className="h-full w-full opacity-60" />
          <Photo src={scenePhotoUrl('footer-landscape')} alt="" bare className="absolute inset-0 h-full w-full opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-t from-parchment/30 to-parchment/90" />
        </div>
        <ul className="grid grid-cols-2 items-center gap-5 sm:grid-cols-5">
          {stats.slice(0, 2).map((s) => (
            <li key={s.label} className="flex items-center gap-3 text-brand">
              <Icon name={s.icon} size={26} />
              <span><span className="block font-display text-2xl font-semibold leading-none">{s.n}</span><span className="text-xs font-semibold text-muted">{s.label}</span></span>
            </li>
          ))}
          <li className="order-first col-span-2 flex items-center justify-center gap-2 sm:order-none sm:col-span-1">
            <EyeMark size={42} />
            <span className="text-center"><span className="block font-display text-2xl font-semibold text-brand">{BRAND.name}</span><span className="text-xs text-muted">{BRAND.line}</span></span>
          </li>
          {stats.slice(2).map((s) => (
            <li key={s.label} className="flex items-center gap-3 text-brand">
              <Icon name={s.icon} size={26} />
              <span><span className="block font-display text-2xl font-semibold leading-none">{s.n}</span><span className="text-xs font-semibold text-muted">{s.label}</span></span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-center font-hand text-2xl text-coral-dark sm:text-right">Nature inspires. Science reveals. You explore.</p>
      </section>
    </div>
  );
}
