import { SCENES } from '../../utils/scenes';
import { useSceneCanvas } from '../../hooks/useSceneCanvas';
import CanvasView from '../ui/CanvasView';

/** Thumbnail with its own cached render. */
function Thumb({ id, title }: { id: string; title: string }) {
  const canvas = useSceneCanvas(id).canvas;
  return <CanvasView source={canvas} label={`Original scene: ${title}`} caption="" />;
}

export default function ScenesTab({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <div>
      <p className="mb-5 max-w-3xl text-sm text-muted">
        {SCENES.length} scenes: real photographs where one has been downloaded (run npm run images), otherwise a generated drawing. Test charts are always generated. Open one to simulate it in any of the eight modes.
      </p>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SCENES.map((scene) => (
          <li key={scene.id} className="card flex min-w-0 flex-col p-4">
            <Thumb id={scene.id} title={scene.title} />
            <p className="eyebrow mt-3">{scene.category}</p>
            <h2 className="mt-1 text-lg text-brand">{scene.title}</h2>
            <p className="mt-1 text-sm text-muted">{scene.description}</p>
            <p className="mt-2 text-sm text-muted">
              <span className="font-semibold text-ink">Look for: </span>
              {scene.lookFor}
            </p>
            <button type="button" className="btn-primary mt-4 self-start" onClick={() => onOpen(scene.id)} aria-label={`Open ${scene.title} in the simulator`}>
              Open in simulator
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
