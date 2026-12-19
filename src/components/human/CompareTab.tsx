import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MODES, getModeInfo, type SimulationMode } from '../../types/simulation';
import { canvasToBlob, downloadBlob, downscaleCanvas } from '../../utils/canvas';
import { loadImageToCanvas, validateImageFile } from '../../utils/imageFile';
import { simulateCanvas } from '../../utils/imageProcessor';
import { buildReportJson, buildReportPng } from '../../utils/report';
import { SCENES } from '../../utils/scenes';
import { useSceneCanvas } from '../../hooks/useSceneCanvas';
import { useSharedFrame } from '../../hooks/useSharedFrame';
import CanvasView from '../ui/CanvasView';
import Icon from '../ui/Icon';
import Notice from '../ui/Notice';
import Segmented from '../ui/Segmented';
import Slider from '../ui/Slider';
import UploadDropzone from '../ui/UploadDropzone';

const WORKING_WIDTH = 960;
const DEFAULT_MODES: SimulationMode[] = ['protanopia', 'deuteranopia', 'tritanopia'];

interface Source {
  canvas: HTMLCanvasElement;
  label: string;
}
type Kind = 'scene' | 'upload' | 'live';

export default function CompareTab() {
  const { frame } = useSharedFrame();
  const [kind, setKind] = useState<Kind>('scene');
  const [sceneId, setSceneId] = useState('traffic');
  const [uploaded, setUploaded] = useState<Source | null>(null);
  const [live, setLive] = useState<Source | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<SimulationMode[]>(DEFAULT_MODES);
  const [blend, setBlend] = useState(100);
  const [severity, setSeverity] = useState(50);
  const [status, setStatus] = useState('');

  const scene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0];
  const sceneCanvas = useSceneCanvas(scene.id).canvas;
  const source: Source | null = kind === 'scene' ? (sceneCanvas ? { canvas: sceneCanvas, label: scene.title } : null) : kind === 'upload' ? uploaded : live;
  const work = useMemo(() => (source ? downscaleCanvas(source.canvas, WORKING_WIDTH) : null), [source]);

  const strengthFor = useCallback((mode: SimulationMode) => (getModeInfo(mode).kind === 'anomalous' ? severity : blend), [blend, severity]);
  const ordered = useMemo(() => MODES.filter((m) => m.id !== 'normal' && selected.includes(m.id)).map((m) => m.id), [selected]);
  const tiles = useMemo(
    () => (work ? ordered.map((mode) => ({ mode, canvas: simulateCanvas(work, mode, strengthFor(mode) / 100) })) : []),
    [work, ordered, strengthFor],
  );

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
      setUploaded({ canvas: loaded.canvas, label: loaded.name });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'This image could not be opened.');
    } finally {
      setBusy(false);
    }
  }, []);

  const toggle = (mode: SimulationMode) => setSelected((cur) => (cur.includes(mode) ? cur.filter((m) => m !== mode) : [...cur, mode]));

  const reset = () => {
    setKind('scene');
    setSceneId('traffic');
    setUploaded(null);
    setLive(null);
    setError(null);
    setSelected(DEFAULT_MODES);
    setBlend(100);
    setSeverity(50);
    setStatus('Comparison reset.');
  };

  const meta = () =>
    work && source
      ? { sourceLabel: source.label, sourceWidth: work.width, sourceHeight: work.height, modes: ordered.map((mode) => ({ mode, valuePercent: strengthFor(mode) })) }
      : null;

  const exportPng = async () => {
    const m = meta();
    if (!work || !m) return;
    try {
      const blob = await buildReportPng(
        [{ label: 'Original', canvas: work }, ...tiles.map((t) => ({ label: `${getModeInfo(t.mode).label} · ${strengthFor(t.mode)}%`, canvas: t.canvas }))],
        m,
      );
      downloadBlob(blob, 'optiflip-comparison-report.png');
      setStatus('Report PNG downloaded.');
    } catch {
      setError('The report could not be created. Please try again.');
    }
  };

  const exportJson = () => {
    const m = meta();
    if (!m) return;
    downloadBlob(new Blob([buildReportJson(m)], { type: 'application/json' }), 'optiflip-comparison-report.json');
    setStatus('Report JSON downloaded.');
  };

  const downloadTile = async (mode: SimulationMode, canvas: HTMLCanvasElement) => {
    downloadBlob(await canvasToBlob(canvas), `optiflip-${mode}.png`);
  };

  return (
    <div className="space-y-5">
      <Notice tone="info">
        This compares a single still frame, not several live camera streams at the same time. Every tile is made from the same pixels. For live viewing use the{' '}
        <Link to="/live" className="text-brand underline underline-offset-4">
          Live Lab
        </Link>
        .
      </Notice>
      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <section className="card space-y-4 p-5">
            <h2 className="text-xl text-brand">Source</h2>
            <Segmented
              label="Source type"
              value={kind}
              onChange={setKind}
              options={[
                { id: 'scene', label: 'Scene' },
                { id: 'upload', label: 'Upload' },
                { id: 'live', label: 'Live snapshot' },
              ]}
            />
            {kind === 'scene' && (
              <div>
                <label htmlFor="cmp-scene" className="text-sm font-semibold text-ink">
                  Scene
                </label>
                <select id="cmp-scene" className="field mt-1.5 w-full" value={sceneId} onChange={(e) => setSceneId(e.target.value)}>
                  {SCENES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.category}: {s.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {kind === 'upload' && (
              <UploadDropzone id="cmp-upload" accept="image/png,image/jpeg" title="Upload an image" hint="PNG or JPEG, up to 20 MB. It stays in this browser." onFile={handleFile} busy={busy} error={error} />
            )}
            {kind === 'live' &&
              (frame ? (
                <div className="text-sm text-muted">
                  <p>A snapshot from the Live Lab is held in memory in this tab.</p>
                  <button type="button" className="btn-primary mt-3" onClick={() => setLive({ canvas: frame.canvas, label: frame.label })}>
                    Use latest live snapshot
                  </button>
                </div>
              ) : (
                <p className="text-sm text-muted">
                  No snapshot yet. Take one in the{' '}
                  <Link to="/live" className="text-brand underline underline-offset-4">
                    Live Lab
                  </Link>
                  , then come back.
                </p>
              ))}
          </section>
          <section className="card space-y-4 p-5">
            <fieldset>
              <legend className="text-xl font-display font-semibold text-brand">Modes to compare</legend>
              <div className="mt-2 grid gap-1">
                {MODES.filter((m) => m.id !== 'normal').map((m) => (
                  <label key={m.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 text-sm hover:bg-sage">
                    <input type="checkbox" checked={selected.includes(m.id)} onChange={() => toggle(m.id)} className="h-5 w-5 accent-forest" />
                    <span className="text-ink">{m.label}</span>
                    {m.rare && <span className="rounded-full bg-saffron/30 px-2 py-0.5 text-[11px] font-semibold text-ink">Rare type</span>}
                  </label>
                ))}
              </div>
            </fieldset>
            <Slider id="cmp-blend" label="Blend with original" help="Applies to protanopia, deuteranopia, tritanopia and achromatopsia. 0% is the original." value={blend} onChange={setBlend} />
            <Slider id="cmp-severity" label="Severity" help="Applies to the -anomaly modes. 100% equals the dichromacy simulation. A model parameter, not a clinical grade." value={severity} onChange={setSeverity} />
            <button type="button" className="btn-secondary" onClick={reset}>
              <Icon name="rotate" size={16} />
              Reset comparison
            </button>
          </section>
        </div>

        <div className="min-w-0">
          {work && source ? (
            <section className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <p className="min-w-0 text-sm text-muted">
                  {source.label} · {work.width}×{work.height}px
                </p>
                <div className="ml-auto flex flex-wrap gap-2">
                  <button type="button" className="btn-primary" onClick={exportPng} disabled={tiles.length === 0}>
                    <Icon name="download" size={16} />
                    Report PNG
                  </button>
                  <button type="button" className="btn-secondary" onClick={exportJson} disabled={tiles.length === 0}>
                    <Icon name="download" size={16} />
                    Report JSON
                  </button>
                </div>
              </div>
              {error && kind !== 'upload' && (
                <p role="alert" className="mt-3 text-sm text-coral-dark">
                  {error}
                </p>
              )}
              <p role="status" aria-live="polite" className="mt-2 text-sm text-brand">
                {status}
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <CanvasView source={work} label="Original" />
                {tiles.map((tile) => (
                  <div key={tile.mode} className="min-w-0">
                    <CanvasView source={tile.canvas} label={`${getModeInfo(tile.mode).label} · ${strengthFor(tile.mode)}%`} />
                    <button type="button" className="btn-secondary btn-sm mt-2" onClick={() => downloadTile(tile.mode, tile.canvas)}>
                      <Icon name="download" size={14} />
                      PNG
                    </button>
                  </div>
                ))}
              </div>
              {tiles.length === 0 && <p className="mt-4 text-sm text-muted">Select at least one mode to compare.</p>}
              <p className="mt-6 text-xs text-muted">All tiles use the Machado et al. (2009) model or the achromatopsia luminance approximation. Approximate simulations for education; not a diagnostic result.</p>
            </section>
          ) : (
            <div className="card flex min-h-64 items-center justify-center p-8 text-center text-muted">Choose a source on the left to begin.</div>
          )}
        </div>
      </div>
    </div>
  );
}
