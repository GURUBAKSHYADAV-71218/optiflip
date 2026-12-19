import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CompareSlider from '../ui/CompareSlider';
import { useSceneCanvas } from '../../hooks/useSceneCanvas';
import { VIEWERS, type ViewerKey } from '../../data/viewers';
import { getScene, SCENES } from '../../utils/scenes';
import { renderViewer } from '../../utils/viewerRender';
import { cx } from '../../utils/cx';

const SCENE_IDS = ['landscape', 'flowers', 'traffic', 'savanna'] as const;
const CHIP: Record<string, string> = { landscape: 'Landscape', flowers: 'Flowers', traffic: 'Traffic', savanna: 'Savanna' };
const THUMBS: { key: ViewerKey; sub: string }[] = [
  { key: 'original', sub: 'Normal' },
  { key: 'human:deuteranopia', sub: 'Red–green' },
  { key: 'animal:dog', sub: 'Dichromatic' },
  { key: 'animal:cat', sub: 'Indicative' },
];

function Thumb({ source, viewer, sub, active, onPick }: { source: HTMLCanvasElement | null; viewer: ViewerKey; sub: string; active: boolean; onPick: () => void }) {
  const canvas = useMemo(() => (source ? renderViewer(source, viewer) : null), [source, viewer]);
  const url = useMemo(() => {
    if (!canvas) return '';
    try {
      return canvas.toDataURL('image/jpeg', 0.7);
    } catch {
      return '';
    }
  }, [canvas]);
  const caption = VIEWERS.find((v) => v.key === viewer)?.caption ?? viewer;
  return (
    <button type="button" aria-pressed={active} onClick={onPick} className={cx('overflow-hidden rounded-xl border bg-card text-left shadow-soft transition', active ? 'border-forest ring-2 ring-forest/40' : 'border-line hover:border-forest')}>
      {url ? <img src={url} alt="" className="h-16 w-full object-cover" /> : <div className="h-16 bg-sage" />}
      <span className="block px-2 py-1.5">
        <span className="block text-xs font-bold text-ink">{caption.replace('Typical human vision', 'Human')}</span>
        <span className="block text-[11px] text-muted">{sub}</span>
      </span>
    </button>
  );
}

/** Before/after slider on the same processing pipeline the labs use (real photograph when one is downloaded). */
export default function SameScene() {
  const [sceneId, setSceneId] = useState<string>(SCENE_IDS[0]);
  const [viewer, setViewer] = useState<ViewerKey>('human:deuteranopia');
  const { canvas: original } = useSceneCanvas(sceneId);
  const processed = useMemo(() => (original ? renderViewer(original, viewer) : null), [original, viewer]);
  const scene = getScene(sceneId);
  const viewerInfo = VIEWERS.find((v) => v.key === viewer);
  const more = VIEWERS.length - THUMBS.length;

  return (
    <section aria-labelledby="same-scene" className="card p-4 sm:p-5">
      <div className="grid items-center gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)_minmax(0,26rem)]">
        <CompareSlider before={original} after={processed} beforeLabel="Human view" afterLabel={viewerInfo?.caption ?? 'Selected view'} description={scene?.description ?? 'A built-in scene.'} />
        <div>
          <p className="eyebrow">Explore the difference</p>
          <h2 id="same-scene" className="mt-1 text-2xl text-brand">Same Scene, Different Eyes</h2>
          <p className="mt-2 text-sm text-muted">See how the same world looks through human and animal vision. Compare, learn and discover what makes each view unique.</p>
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Choose a scene">
            {SCENE_IDS.map((id) => (
              <button key={id} type="button" aria-pressed={sceneId === id} onClick={() => setSceneId(id)} className={cx('min-h-8 rounded-full border px-3 text-xs font-semibold', sceneId === id ? 'border-forest bg-forest text-ivory' : 'border-line bg-card text-brand hover:border-forest')}>
                {CHIP[id]}
              </button>
            ))}
          </div>
          <Link to={`/animal-vision`} className="btn-primary mt-4">Try It Now</Link>
        </div>
        <div className="grid grid-cols-5 items-stretch gap-2">
          {THUMBS.map((t) => (
            <div key={t.key} className="col-span-1 min-w-0">
              <Thumb source={original} viewer={t.key} sub={t.sub} active={viewer === t.key} onPick={() => setViewer(t.key)} />
            </div>
          ))}
          <Link to="/animal-vision" className="flex flex-col items-center justify-center rounded-xl bg-sage p-2 text-center text-brand hover:bg-line">
            <span className="font-display text-lg font-semibold">+{more}</span>
            <span className="text-[11px] font-semibold">more views</span>
          </Link>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted">Simulations use published models and are approximations, not diagnoses. {SCENES.length} scenes are available in the labs.</p>
    </section>
  );
}
