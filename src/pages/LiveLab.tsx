import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import CameraStage from '../components/live/CameraStage';
import ModePicker from '../components/human/ModePicker';
import ModeStrength from '../components/human/ModeStrength';
import Icon from '../components/ui/Icon';
import Notice from '../components/ui/Notice';
import PageHeader from '../components/ui/PageHeader';
import Segmented from '../components/ui/Segmented';
import { useCamera } from '../hooks/useCamera';
import { useCameraStatus } from '../hooks/useCameraStatus';
import { useQuickActions } from '../hooks/useQuickActions';
import { useSharedFrame } from '../hooks/useSharedFrame';
import { useSimulation } from '../hooks/useSimulation';
import { getModeInfo, type SimulationMode, type ViewLayout } from '../types/simulation';
import { cloneCanvas } from '../utils/canvas';
import { simulationMatrix } from '../utils/imageProcessor';
import { captureSnapshot, downloadUrl, revokeSnapshot, snapshotFilename, type Snapshot } from '../utils/snapshot';
import StudyPanel from '../components/study/StudyPanel';
import { STUDY } from '../data/study';

const RESOLUTIONS = [
  { id: '480', label: 'Low · 480' },
  { id: '720', label: 'Medium · 720' },
  { id: '1080', label: 'High · 1080' },
] as const;
type ResId = (typeof RESOLUTIONS)[number]['id'];

export default function LiveLab() {
  const [params] = useSearchParams();
  const camera = useCamera();
  const { setStatus } = useCameraStatus();
  const { setFrame } = useSharedFrame();
  const { registerSnapshot } = useQuickActions();
  const stageRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<HTMLButtonElement>(null);

  const [mode, setModeState] = useState<SimulationMode>('deuteranopia');
  const [value, setValue] = useState(getModeInfo('deuteranopia').defaultValue);
  const [layout, setLayout] = useState<ViewLayout>('simulated');
  const [res, setRes] = useState<ResId>('480');
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const info = getModeInfo(mode);
  const active = camera.status === 'active';
  const matrix = useMemo(() => simulationMatrix(mode, value / 100), [mode, value]);
  const simulatedLabel = info.kind === 'reference' ? info.label : `${info.label} · ${value}%`;
  const fullscreenSupported = typeof document !== 'undefined' && document.fullscreenEnabled === true;

  const sim = useSimulation({ videoRef: camera.videoRef, active, matrix, compare: layout === 'split', targetHeight: Number(res) });

  useEffect(() => setStatus(camera.status), [camera.status, setStatus]);
  useEffect(() => () => setStatus('idle'), [setStatus]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  useEffect(() => () => revokeSnapshot(snapshot), [snapshot]);

  // ?start=1 only brings the Start button into view and focuses it. It never starts the camera.
  const wantsStart = params.get('start') === '1';
  useEffect(() => {
    if (!wantsStart) return;
    const button = startRef.current;
    if (button) {
      button.scrollIntoView({ block: 'center' });
      button.focus();
    }
  }, [wantsStart]);

  const setMode = (next: SimulationMode) => {
    setModeState(next);
    setValue(getModeInfo(next).defaultValue);
  };

  const takeSnapshot = useCallback(async () => {
    const frames = sim.captureFrames();
    if (!frames) {
      setNotice('Start the camera, then press Take snapshot.');
      return;
    }
    try {
      const next = await captureSnapshot(frames, { mode, modeLabel: info.label, intensity: value });
      setSnapshot(next);
      setFrame({ canvas: cloneCanvas(frames.original), label: `Live snapshot (${new Date(next.takenAt).toLocaleTimeString()})` });
      setNotice('Snapshot taken. It is held in this tab only; the original frame is also available in Human Vision Lab, Compare modes.');
    } catch {
      setNotice('The snapshot could not be created. Please try again.');
    }
  }, [sim, mode, info.label, value, setFrame]);

  // Let the sidebar's Take a Snapshot reach the latest handler while this page is mounted.
  const snapRef = useRef(takeSnapshot);
  snapRef.current = takeSnapshot;
  useEffect(() => {
    registerSnapshot(() => void snapRef.current());
    return () => registerSnapshot(null);
  }, [registerSnapshot]);

  const toggleFullscreen = () => {
    const stage = stageRef.current;
    if (!stage) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stage.requestFullscreen().catch(() => setNotice('Fullscreen was blocked by the browser.'));
  };

  const stats = sim.stats;
  const showSnapshotHint = params.get('snapshot') === '1' && !active;

  return (
    <div>
      <PageHeader
        eyebrow="Live Lab"
        title="See your surroundings through other eyes"
        intro="Run a color-vision simulation on your own camera, live. Pick a mode, adjust its strength and take a snapshot."
      />
      <div className="mb-6">
        <StudyPanel topic={STUDY.live} />
      </div>
      {showSnapshotHint && (
        <Notice tone="info" className="mb-5">
          Start the camera, then press Take snapshot.
        </Notice>
      )}
      <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5 order-2 lg:order-1">
          <section className="card space-y-4 p-5">
            <h2 className="text-xl text-brand">Camera</h2>
            <p className="text-sm text-muted">
              Access is requested only when you press Start, so the browser can show the live view. Frames never leave your browser: they are processed on this device and are not recorded or uploaded.
            </p>
            <div className="flex flex-wrap gap-2">
              {!active ? (
                <button type="button" className="btn-primary" onClick={() => void camera.start()} disabled={camera.status === 'requesting'}>
                  <Icon name="camera" size={16} />
                  Start camera
                </button>
              ) : (
                <button type="button" className="btn-coral" onClick={camera.stop}>
                  <Icon name="close" size={16} />
                  Stop camera
                </button>
              )}
              {active && camera.devices.length > 1 && (
                <button type="button" className="btn-secondary" onClick={camera.switchCamera}>
                  <Icon name="rotate" size={16} />
                  Switch camera
                </button>
              )}
            </div>
            <p role="status" aria-live="polite" className="text-sm text-ink">
              Status: <span className="font-semibold">{STATUS_TEXT[camera.status]}</span>
            </p>
          </section>

          <section className="card space-y-4 p-5">
            <h2 className="text-xl text-brand">Simulation</h2>
            <ModePicker name="live-mode" value={mode} onChange={setMode} compact />
            <ModeStrength id="live-strength" info={info} value={value} onChange={setValue} />
            <div>
              <p className="mb-1.5 text-sm font-semibold text-ink">Layout</p>
              <Segmented
                label="Layout"
                value={layout}
                onChange={setLayout}
                options={[
                  { id: 'simulated', label: 'Simulated only' },
                  { id: 'split', label: 'Side by side' },
                ]}
              />
            </div>
            <div>
              <label htmlFor="live-res" className="text-sm font-semibold text-ink">
                Processing resolution
              </label>
              <select id="live-res" className="field mt-1.5 w-full" value={res} onChange={(e) => setRes(e.target.value as ResId)}>
                {RESOLUTIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-muted">Never higher than your camera provides. Lower is faster on slow devices.</p>
            </div>
          </section>
        </div>

        <div className="min-w-0 space-y-5 order-1 lg:order-2">
          <section className="card p-4 sm:p-5">
            <CameraStage
              videoRef={camera.videoRef}
              outputRef={sim.outputRef}
              originalRef={sim.originalRef}
              stageRef={stageRef}
              startRef={startRef}
              status={camera.status}
              layout={layout}
              simulatedLabel={simulatedLabel}
              stats={stats}
              isFullscreen={isFullscreen}
              onStart={() => void camera.start()}
              onExitFullscreen={toggleFullscreen}
            />
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button type="button" className="btn-accent" onClick={() => void takeSnapshot()}>
                <Icon name="image" size={16} />
                Take snapshot
              </button>
              {fullscreenSupported && (
                <button type="button" className="btn-secondary" onClick={toggleFullscreen} disabled={!active}>
                  <Icon name="maximize" size={16} />
                  Fullscreen
                </button>
              )}
            </div>
            <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm text-brand">
              {notice}
            </p>
            <dl className="mt-3 grid grid-cols-3 gap-3 rounded-xl bg-sage p-3 text-sm" aria-label="Measured performance in this browser">
              <div>
                <dt className="text-xs text-muted">Frames per second</dt>
                <dd className="tabular font-semibold text-ink">{active && stats.fps !== null ? stats.fps : 'n/a'}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Frame time</dt>
                <dd className="tabular font-semibold text-ink">{active && stats.frameMs !== null ? `${stats.frameMs.toFixed(1)} ms` : 'n/a'}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Resolution</dt>
                <dd className="tabular font-semibold text-ink">{active && stats.width > 0 ? `${stats.width}×${stats.height}` : 'n/a'}</dd>
              </div>
            </dl>
            <p className="mt-2 text-xs text-muted">Values are measured on this device while the camera is on and shown as n/a otherwise.</p>
          </section>

          {snapshot && (
            <section className="card p-5" aria-labelledby="snap-h">
              <h2 id="snap-h" className="text-xl text-brand">
                Snapshot
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <figure className="min-w-0">
                  <img src={snapshot.originalUrl} alt="Original camera frame" className="block h-auto w-full rounded-xl border border-line" />
                  <figcaption className="mt-1.5 text-sm text-ink">Original</figcaption>
                </figure>
                <figure className="min-w-0">
                  <img src={snapshot.simulatedUrl} alt={`Simulated frame: ${snapshot.modeLabel}`} className="block h-auto w-full rounded-xl border border-line" />
                  <figcaption className="mt-1.5 text-sm text-ink">{snapshot.modeLabel}</figcaption>
                </figure>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn-primary" onClick={() => downloadUrl(snapshot.simulatedUrl, snapshotFilename('simulated', snapshot.mode))}>
                  <Icon name="download" size={16} />
                  Simulated PNG
                </button>
                <button type="button" className="btn-secondary" onClick={() => downloadUrl(snapshot.originalUrl, snapshotFilename('original', snapshot.mode))}>
                  <Icon name="download" size={16} />
                  Original PNG
                </button>
                <button type="button" className="btn-ghost" onClick={() => setSnapshot(null)}>
                  Dismiss
                </button>
              </div>
            </section>
          )}

          <Notice tone="warn" title="Tip">
            This is an educational approximation, not a medical test. Camera, display and lighting change what you see, and people with the same condition do not all see alike. Tritan modes and the achromatopsia approximation are weaker approximations.
          </Notice>
        </div>
      </div>
    </div>
  );
}

const STATUS_TEXT = {
  idle: 'Camera off',
  requesting: 'Waiting for permission',
  active: 'Camera on',
  denied: 'Access blocked',
  'no-device': 'No camera found',
  unavailable: 'Camera unavailable',
  unsupported: 'Not supported in this browser',
} as const;
