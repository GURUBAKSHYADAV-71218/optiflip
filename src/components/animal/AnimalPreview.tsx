import { useEffect, useMemo, useState } from 'react';
import CompareSlider from '../ui/CompareSlider';
import Notice from '../ui/Notice';
import { simulateCanvasWithMatrix } from '../../utils/imageProcessor';
import { getScene } from '../../utils/scenes';
import { SCENE_HEIGHT, SCENE_WIDTH } from '../../utils/scenes';
import { loadPhotoCanvas } from '../../utils/scenePhotos';
import { useSceneCanvas } from '../../hooks/useSceneCanvas';
import { animalPhotoCount, animalPhotoPosition, animalPhotoUrl } from '../../data/images';
import { resolveAnimalView } from '../../data/animalViews';
import type { Animal } from '../../data/animals';

const SCENE_IDS = ['flowers', 'parrot', 'traffic', 'savanna', 'landscape'];

/** The animal's own photographs, as canvases, keeping only the ones that exist. */
function useAnimalPhotos(animal: Animal) {
  const [photos, setPhotos] = useState<{ n: number; canvas: HTMLCanvasElement }[]>([]);
  useEffect(() => {
    let live = true;
    const focusY = parseFloat(animalPhotoPosition(animal.id).split(' ')[1] ?? '50') / 100;
    Promise.all(
      Array.from({ length: animalPhotoCount(animal.id) }, (_, i) =>
        loadPhotoCanvas(animalPhotoUrl(animal.id, i + 1), SCENE_WIDTH, SCENE_HEIGHT, Number.isFinite(focusY) ? focusY : 0.5)
          .then((canvas) => ({ n: i + 1, canvas }))
          .catch(() => null),
      ),
    ).then((found) => {
      if (live) setPhotos(found.filter((p): p is { n: number; canvas: HTMLCanvasElement } => p !== null));
    });
    return () => {
      live = false;
    };
  }, [animal.id]);
  return photos;
}

export default function AnimalPreview({ animal }: { animal: Animal }) {
  const view = useMemo(() => resolveAnimalView(animal), [animal]);
  const photos = useAnimalPhotos(animal);
  const [source, setSource] = useState<string>('photo-1');
  const sceneId = source.startsWith('scene-') ? source.slice(6) : undefined;
  const sceneCanvas = useSceneCanvas(sceneId).canvas;
  const photoN = source.startsWith('photo-') ? Number(source.slice(6)) : undefined;
  const photo = photos.find((p) => p.n === photoN) ?? (photoN !== undefined ? photos[0] : undefined);
  const original = sceneId ? sceneCanvas : photo?.canvas ?? null;
  const description = sceneId ? getScene(sceneId)?.description ?? '' : `Photograph of a ${animal.name.toLowerCase()}`;

  const after = useMemo(() => (original && view.matrix ? simulateCanvasWithMatrix(original, view.matrix) : null), [original, view.matrix]);
  const channelImages = useMemo(
    () => (original ? view.channels.map((c) => ({ ...c, canvas: simulateCanvasWithMatrix(original, c.matrix) })) : []),
    [original, view.channels],
  );

  if (view.kind === 'none') {
    return (
      <Notice title="No view offered for this animal">
        {view.note} Nothing is drawn here because any picture would be invented rather than sourced.
      </Notice>
    );
  }

  return (
    <div>
      {view.kind === 'stand-in' && (
        <Notice tone="warn" title={`Stand-in view: ${view.basisName}`} className="mb-3">{view.note}</Notice>
      )}
      {view.kind === 'model' && animal.tier !== 'A' && (
        <Notice tone="warn" title="Indicative illustration" className="mb-3">
          Only part of this species' data is sourced or the values are behavioural, so this is a conceptual illustration, not a measured model.
        </Notice>
      )}
      {view.matrix ? (
        <CompareSlider before={original} after={after} beforeLabel="Typical human" afterLabel={view.headline} description={description} />
      ) : (
        <div>
          <h3 className="text-lg text-brand">{view.headline}</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <ChannelTile label="Typical human (original)" canvas={original} />
            {channelImages.map((c) => (
              <ChannelTile key={c.label} label={`${c.label} · ${c.peakNm} nm`} canvas={c.canvas} />
            ))}
          </div>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Picture to view">
        {photos.map((p) => (
          <button key={`p${p.n}`} type="button" aria-pressed={source === `photo-${p.n}`} onClick={() => setSource(`photo-${p.n}`)} className={chip(source === `photo-${p.n}`)}>
            {animal.name} photo {p.n}
          </button>
        ))}
        {SCENE_IDS.map((id) => (
          <button key={id} type="button" aria-pressed={source === `scene-${id}`} onClick={() => setSource(`scene-${id}`)} className={chip(source === `scene-${id}`)}>
            {getScene(id)?.title ?? id}
          </button>
        ))}
      </div>
      {view.kind !== 'stand-in' && <p className="mt-2 text-sm text-muted">{view.kind === 'model' ? view.note : view.note}</p>}
      <p className="mt-2 text-sm text-muted">Brightness, acuity, motion, UV and polarisation are not modelled; a screen shows only three primaries.</p>
    </div>
  );
}

const chip = (on: boolean) => `min-h-9 rounded-full border px-3 text-sm font-semibold ${on ? 'border-forest bg-forest text-ivory' : 'border-line bg-card text-brand hover:border-forest'}`;

function ChannelTile({ label, canvas }: { label: string; canvas: HTMLCanvasElement | null }) {
  const [url, setUrl] = useState<string>('');
  useEffect(() => {
    setUrl(canvas ? canvas.toDataURL('image/jpeg', 0.85) : '');
  }, [canvas]);
  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-card">
      {url ? <img src={url} alt={label} className="aspect-[8/5] w-full object-cover" /> : <div className="aspect-[8/5] w-full bg-sage" />}
      <figcaption className="px-3 py-2 text-xs font-semibold text-muted">{label}</figcaption>
    </figure>
  );
}
