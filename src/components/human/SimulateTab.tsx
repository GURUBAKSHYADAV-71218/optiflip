import { useCallback, useMemo, useState } from 'react';
import { getModeInfo, SIMULATION_MODE_IDS, type SimulationMode } from '../../types/simulation';
import { canvasToBlob, downloadBlob } from '../../utils/canvas';
import { loadImageToCanvas, validateImageFile } from '../../utils/imageFile';
import { simulateCanvas } from '../../utils/imageProcessor';
import { getScene } from '../../utils/scenes';
import { useSceneCanvas } from '../../hooks/useSceneCanvas';
import { usePassport } from '../../hooks/usePassport';
import { updatePassport } from '../../lib/passport';
import CanvasView from '../ui/CanvasView';
import CompareSlider from '../ui/CompareSlider';
import Notice from '../ui/Notice';
import Segmented from '../ui/Segmented';
import UploadDropzone from '../ui/UploadDropzone';
import Icon from '../ui/Icon';
import ModeExplainer from './ModeExplainer';
import StudyPanel from '../study/StudyPanel';
import { modeStudy } from '../../data/study';
import ModePicker from './ModePicker';
import ModeStrength from './ModeStrength';
import SceneChooser from './SceneChooser';

interface Props {
  sceneId: string;
  onScene: (id: string) => void;
}

type View = 'slider' | 'side';

interface Upload {
  canvas: HTMLCanvasElement;
  name: string;
  note: string | null;
}

export default function SimulateTab({ sceneId, onScene }: Props) {
  const passport = usePassport();
  const [mode, setModeState] = useState<SimulationMode>(() => {
    const saved = passport.preferences.mode;
    return (SIMULATION_MODE_IDS as readonly string[]).includes(saved) ? (saved as SimulationMode) : 'deuteranopia';
  });
  const [value, setValue] = useState(() => {
    const saved = passport.preferences.mode;
    return (SIMULATION_MODE_IDS as readonly string[]).includes(saved) ? passport.preferences.severity : getModeInfo('deuteranopia').defaultValue;
  });
  const [view, setView] = useState<View>('slider');
  const [upload, setUpload] = useState<Upload | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  const info = getModeInfo(mode);
  const scene = getScene(sceneId) ?? getScene('traffic');
  const sceneCanvas = useSceneCanvas(scene?.id).canvas;
  const source = upload ? upload.canvas : sceneCanvas;
  const sourceName = upload ? upload.name : (scene?.title ?? 'Scene');
  const simulated = useMemo(() => (source ? simulateCanvas(source, mode, value / 100) : null), [source, mode, value]);
  const simulatedLabel = `${info.label}${info.kind === 'reference' ? '' : ` · ${value}%`}`;

  const setMode = (next: SimulationMode) => {
    setModeState(next);
    setValue(getModeInfo(next).defaultValue);
    setStatus('');
  };

  const handleFile = useCallback(async (file: File) => {
    const problem = validateImageFile(file);
    if (problem) {
      setUploadError(problem);
      return;
    }
    setUploadError(null);
    setBusy(true);
    try {
      const loaded = await loadImageToCanvas(file);
      setUpload({
        canvas: loaded.canvas,
        name: loaded.name,
        note: loaded.downscaled ? `Working copy reduced from ${loaded.originalWidth}×${loaded.originalHeight} to ${loaded.canvas.width}×${loaded.canvas.height} px. Your file is unchanged.` : null,
      });
    } catch (failure) {
      setUploadError(failure instanceof Error ? failure.message : 'This image could not be opened.');
    } finally {
      setBusy(false);
    }
  }, []);

  const reset = () => {
    setValue(info.defaultValue);
    setView('slider');
    setUpload(null);
    setUploadError(null);
    setStatus('Reset: strength, view and source are back to their defaults.');
  };

  const download = async () => {
    if (!simulated) return;
    downloadBlob(await canvasToBlob(simulated), `optiflip-${mode}-simulated.png`);
    setStatus('Simulated PNG downloaded.');
  };

  const saveDefault = () => {
    const ok = updatePassport((draft) => ({ ...draft, preferences: { ...draft.preferences, mode, severity: value } }));
    setStatus(
      ok
        ? `Saved ${info.label} at ${value}% as your default on this device.`
        : 'Could not save: this browser is blocking local storage, so the default applies to this session only.',
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div className="min-w-0 space-y-5">
        <section className="card p-5">
          <h2 className="text-xl text-brand">1. Choose a source</h2>
          <div className="mt-3">
            <SceneChooser
              value={upload ? null : (scene?.id ?? null)}
              onChange={(id) => {
                setUpload(null);
                setUploadError(null);
                onScene(id);
              }}
            />
          </div>
          <div className="mt-4">
            <UploadDropzone id="hv-upload" accept="image/png,image/jpeg" title="Or use your own image" hint="PNG or JPEG, up to 20 MB. It stays in this browser." onFile={handleFile} busy={busy} error={uploadError} />
          </div>
        </section>
        <section className="card p-5">
          <h2 className="text-xl text-brand">2. Choose a mode</h2>
          <div className="mt-3 space-y-4">
            <ModePicker name="hv-mode" value={mode} onChange={setMode} />
            <ModeStrength id="hv-strength" info={info} value={value} onChange={setValue} />
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-secondary" onClick={reset}>
                <Icon name="rotate" size={16} />
                Reset
              </button>
              <button type="button" className="btn-primary" onClick={saveDefault}>
                <Icon name="bookmark" size={16} />
                Save as my default
              </button>
            </div>
          </div>
        </section>
      </div>

      <div className="min-w-0 space-y-5">
        <section className="card p-5 sm:p-6" aria-labelledby="hv-result">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 id="hv-result" className="text-xl text-brand">
                {sourceName}
              </h2>
              <p className="text-sm text-muted">
                Showing: original vs. {simulatedLabel}
                {info.kind === 'reference' && ' (no change applied)'}
              </p>
            </div>
            <Segmented
              label="Layout"
              value={view}
              onChange={setView}
              options={[
                { id: 'slider', label: 'Slider' },
                { id: 'side', label: 'Side by side' },
              ]}
            />
          </div>
          <div className="mt-4">
            {view === 'slider' ? (
              <CompareSlider before={source} after={simulated} beforeLabel="Original" afterLabel={simulatedLabel} description={scene && !upload ? scene.description : `Your image ${sourceName}.`} />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <CanvasView source={source} label={`Original: ${sourceName}`} caption="Original" />
                <CanvasView source={simulated} label={`${simulatedLabel}: ${sourceName}`} caption={simulatedLabel} />
              </div>
            )}
          </div>
          {upload?.note && <p className="mt-3 text-sm text-muted">{upload.note}</p>}
          {scene && !upload && (
            <p className="mt-3 text-sm leading-relaxed text-muted">
              <span className="font-semibold text-ink">What to look for: </span>
              {scene.lookFor}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" className="btn-primary" onClick={download} disabled={!simulated}>
              <Icon name="download" size={16} />
              Download simulated PNG
            </button>
            <p role="status" aria-live="polite" className="text-sm text-brand">
              {status}
            </p>
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="text-xl text-brand">About this mode</h2>
          <div className="mt-3">
            <ModeExplainer info={info} strength={value / 100} />
          </div>
          <div className="mt-4">
            <StudyPanel topic={modeStudy(info)} label="Study this mode" />
          </div>
        </section>

        <Notice tone="warn" title="Honest scope">
          These are approximations for education and awareness, not a diagnosis or a clinical test, and people with the same condition do not all see alike. Tritanopia, tritanomaly and the achromatopsia approximation are weaker approximations than the red-green modes. Blue Cone Monochromacy is intentionally not offered because no documented method was found for simulating it.
        </Notice>
      </div>
    </div>
  );
}
