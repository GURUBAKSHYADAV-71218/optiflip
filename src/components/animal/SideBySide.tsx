import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CanvasView from '../ui/CanvasView';
import Notice from '../ui/Notice';
import { VIEWERS, type ViewerKey } from '../../data/viewers';
import { SCENES } from '../../utils/scenes';
import { useSceneCanvas } from '../../hooks/useSceneCanvas';
import { renderViewer } from '../../utils/viewerRender';

const DEFAULTS: ViewerKey[] = ['original', 'human:deuteranopia', 'animal:dog', 'animal:honeybee'];

export default function SideBySide() {
  const [sceneId, setSceneId] = useState<string>('flowers');
  const [selected, setSelected] = useState<ViewerKey[]>(DEFAULTS);
  const source = useSceneCanvas(sceneId).canvas;

  const shown = useMemo(() => {
    if (!source) return [];
    return VIEWERS.filter((v) => selected.includes(v.key)).map((v) => ({ viewer: v, canvas: renderViewer(source, v.key) }));
  }, [source, selected]);

  const toggle = (key: ViewerKey) => setSelected((cur) => (cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]));

  return (
    <section aria-labelledby="sbs-title" className="card mb-8 p-5 sm:p-6">
      <p className="eyebrow">Compare</p>
      <h2 id="sbs-title" className="mt-1 text-2xl text-brand">One scene, different eyes</h2>
      <p className="mt-1 max-w-3xl text-sm text-muted">Pick a scene and any viewers. Animals appear only where cited receptor data supports a preview.</p>

      <div className="mt-4 grid gap-4 md:grid-cols-[14rem_minmax(0,1fr)]">
        <div>
          <label htmlFor="sbs-scene" className="block text-sm font-semibold">Scene</label>
          <select id="sbs-scene" className="field mt-1 w-full" value={sceneId} onChange={(e) => setSceneId(e.target.value)}>
            {SCENES.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
          <fieldset className="mt-4">
            <legend className="text-sm font-semibold">Viewers</legend>
            <ul className="mt-1 space-y-1">
              {VIEWERS.map((v) => (
                <li key={v.key}>
                  <label className="flex min-h-9 items-center gap-2 text-sm">
                    <input type="checkbox" checked={selected.includes(v.key)} onChange={() => toggle(v.key)} className="h-4 w-4 accent-forest" />
                    {v.caption}
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        </div>
        <div className="min-w-0">
          {shown.length === 0 ? (
            <Notice title="Nothing selected">Choose at least one viewer to see the scene.</Notice>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {shown.map(({ viewer, canvas }) => (
                <li key={viewer.key} className="min-w-0">
                  <CanvasView source={canvas} label={`${SCENES.find((s) => s.id === sceneId)?.title ?? 'Scene'} as seen by: ${viewer.caption}`} caption={viewer.caption} />
                  <p className="mt-1 text-xs text-muted">
                    {viewer.detail}{' '}
                    {viewer.studyTo && <Link to={viewer.studyTo} className="font-semibold text-brand underline underline-offset-4">Study</Link>}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <p className="mt-4 text-xs text-muted">A screen shows only three primaries, so ultraviolet, polarisation and brightness differences are not shown. Animal images show receptor catch only, not what the animal experiences.</p>
    </section>
  );
}
