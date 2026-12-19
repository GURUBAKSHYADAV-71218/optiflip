import { useCallback, useMemo, useState } from 'react';
import { getModeInfo, type SimulationMode } from '../../types/simulation';
import { canvasToBlob, downloadBlob } from '../../utils/canvas';
import { loadImageToCanvas, MAX_DIMENSION, validateImageFile } from '../../utils/imageFile';
import { simulateCanvas } from '../../utils/imageProcessor';
import ModePicker from '../human/ModePicker';
import ModeStrength from '../human/ModeStrength';
import CanvasView from '../ui/CanvasView';
import CompareSlider from '../ui/CompareSlider';
import Icon from '../ui/Icon';
import Segmented from '../ui/Segmented';
import UploadDropzone from '../ui/UploadDropzone';
import ScopeNotice from './ScopeNotice';

type View = 'slider' | 'side' | 'simulated' | 'original';

interface Loaded {
  canvas: HTMLCanvasElement;
  name: string;
  note: string | null;
}

export default function ImageTab() {
  const [image, setImage] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [mode, setModeState] = useState<SimulationMode>('deuteranopia');
  const [value, setValue] = useState(getModeInfo('deuteranopia').defaultValue);
  const [view, setView] = useState<View>('slider');
  const [status, setStatus] = useState('');

  const info = getModeInfo(mode);
  const label = info.kind === 'reference' ? info.label : `${info.label} · ${value}%`;
  const simulated = useMemo(() => (image ? simulateCanvas(image.canvas, mode, value / 100) : null), [image, mode, value]);

  const handleFile = useCallback(async (file: File) => {
    const problem = validateImageFile(file);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const loaded = await loadImageToCanvas(file);
      setImage({
        canvas: loaded.canvas,
        name: loaded.name,
        note: loaded.downscaled
          ? `Working copy: this image is ${loaded.originalWidth}×${loaded.originalHeight} px, so it was reduced to ${loaded.canvas.width}×${loaded.canvas.height} px (longest side ${MAX_DIMENSION}) to limit memory use. Downloads use the working copy. Your file is unchanged.`
          : null,
      });
      setStatus('');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'This image could not be opened.');
    } finally {
      setBusy(false);
    }
  }, []);

  const setMode = (next: SimulationMode) => {
    setModeState(next);
    setValue(getModeInfo(next).defaultValue);
  };

  const reset = () => {
    setImage(null);
    setError(null);
    setModeState('deuteranopia');
    setValue(getModeInfo('deuteranopia').defaultValue);
    setView('slider');
    setStatus('Reset. Choose an image to start again.');
  };

  const save = async (kind: 'simulated' | 'original') => {
    const canvas = kind === 'simulated' ? simulated : image?.canvas;
    if (!canvas) return;
    downloadBlob(await canvasToBlob(canvas), kind === 'simulated' ? `optiflip-${mode}-simulated.png` : 'optiflip-original.png');
    setStatus(`${kind === 'simulated' ? 'Simulated' : 'Original'} PNG downloaded.`);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div className="min-w-0 space-y-5">
        <section className="card space-y-4 p-5">
          <h2 className="text-xl text-brand">Image</h2>
          <UploadDropzone id="studio-image" accept="image/png,image/jpeg" title="Choose a PNG or JPEG" hint="Up to 20 MB. It stays in this browser." onFile={handleFile} busy={busy} error={error} />
        </section>
        <section className="card space-y-4 p-5">
          <h2 className="text-xl text-brand">Simulation</h2>
          <ModePicker name="studio-img-mode" value={mode} onChange={setMode} compact />
          <ModeStrength id="studio-img-strength" info={info} value={value} onChange={setValue} />
          <button type="button" className="btn-secondary" onClick={reset}>
            <Icon name="rotate" size={16} />
            Reset
          </button>
        </section>
      </div>
      <div className="min-w-0 space-y-5">
        <section className="card p-5 sm:p-6" aria-busy={busy}>
          {image && simulated ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="min-w-0 break-words text-sm text-muted">
                  {image.name} · {image.canvas.width}×{image.canvas.height} px
                </p>
                <Segmented
                  label="View"
                  value={view}
                  onChange={setView}
                  options={[
                    { id: 'slider', label: 'Slider' },
                    { id: 'side', label: 'Side by side' },
                    { id: 'simulated', label: 'Simulated' },
                    { id: 'original', label: 'Original' },
                  ]}
                />
              </div>
              <div className="mt-4">
                {view === 'slider' && <CompareSlider before={image.canvas} after={simulated} beforeLabel="Original" afterLabel={label} description={`Your image ${image.name}.`} />}
                {view === 'side' && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <CanvasView source={image.canvas} label={`Original: ${image.name}`} caption="Original" />
                    <CanvasView source={simulated} label={`${label}: ${image.name}`} caption={label} />
                  </div>
                )}
                {view === 'simulated' && <CanvasView source={simulated} label={`${label}: ${image.name}`} caption={label} />}
                {view === 'original' && <CanvasView source={image.canvas} label={`Original: ${image.name}`} caption="Original" />}
              </div>
              {image.note && <p className="mt-3 text-sm text-muted">{image.note}</p>}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button type="button" className="btn-primary" onClick={() => void save('simulated')}>
                  <Icon name="download" size={16} />
                  Download simulated PNG
                </button>
                <button type="button" className="btn-secondary" onClick={() => void save('original')}>
                  <Icon name="download" size={16} />
                  Download original PNG
                </button>
              </div>
            </>
          ) : (
            <p className="py-10 text-center text-muted">{busy ? 'Opening image…' : 'Choose an image to see the simulation here.'}</p>
          )}
          <p role="status" aria-live="polite" className="mt-3 text-sm text-brand">
            {status}
          </p>
        </section>
        <ScopeNotice kind="image" />
      </div>
    </div>
  );
}
