import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSimulation } from '../../hooks/useSimulation';
import { getModeInfo, type SimulationMode } from '../../types/simulation';
import { downloadBlob } from '../../utils/canvas';
import { simulationMatrix } from '../../utils/imageProcessor';
import {
  detectRecordingSupport,
  formatDuration,
  PLAYBACK_SPEEDS,
  recordingFilename,
  startCanvasRecording,
  validateVideoFile,
  VIDEO_ACCEPT,
  type ActiveRecording,
} from '../../utils/videoExport';
import ModePicker from '../human/ModePicker';
import ModeStrength from '../human/ModeStrength';
import Icon from '../ui/Icon';
import Notice from '../ui/Notice';
import UploadDropzone from '../ui/UploadDropzone';
import ScopeNotice from './ScopeNotice';

export default function VideoTab() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const recordingRef = useRef<ActiveRecording | null>(null);
  const support = useMemo(() => detectRecordingSupport(), []);

  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pickError, setPickError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loop, setLoop] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [side, setSide] = useState(false);
  const [mode, setModeState] = useState<SimulationMode>('deuteranopia');
  const [value, setValue] = useState(getModeInfo('deuteranopia').defaultValue);
  const [recording, setRecording] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; mode: SimulationMode } | null>(null);
  const [status, setStatus] = useState('');

  const info = getModeInfo(mode);
  const matrix = useMemo(() => simulationMatrix(mode, value / 100), [mode, value]);
  const label = info.kind === 'reference' ? info.label : `${info.label} · ${value}%`;
  const active = !!url && ready && !error;
  const sim = useSimulation({ videoRef, active, matrix, compare: side, targetHeight: 720 });

  // Object URL lifecycle: revoked when the file changes and on unmount.
  useEffect(() => {
    if (!file) {
      setUrl(null);
      return;
    }
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  useEffect(
    () => () => {
      const current = recordingRef.current;
      recordingRef.current = null;
      void current?.stop().catch(() => undefined);
    },
    [],
  );

  const chooseFile = useCallback((picked: File) => {
    const problem = validateVideoFile(picked);
    if (problem) {
      setPickError(problem);
      return;
    }
    setPickError(null);
    const current = recordingRef.current;
    recordingRef.current = null;
    void current?.stop().catch(() => undefined);
    setRecording(false);
    setResult(null);
    setError(null);
    setReady(false);
    setPlaying(false);
    setTime(0);
    setDuration(0);
    setStatus('');
    setFile(picked);
  }, []);

  const onMeta = () => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = speed;
    setDuration(Number.isFinite(video.duration) ? video.duration : 0);
    setReady(true);
  };

  const onVideoError = () => {
    setReady(false);
    setPlaying(false);
    setError('This video could not be decoded. Its codec may not be supported by this browser. Try an MP4 (H.264) or WebM file.');
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => setError('Playback was blocked or the video could not be decoded.'));
    else video.pause();
  };

  const seek = (next: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = next;
    setTime(next);
  };

  const changeSpeed = (next: number) => {
    setSpeed(next);
    if (videoRef.current) videoRef.current.playbackRate = next;
  };

  const setMode = (next: SimulationMode) => {
    setModeState(next);
    setValue(getModeInfo(next).defaultValue);
  };

  const reset = () => {
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.currentTime = 0;
      video.playbackRate = 1;
    }
    setModeState('deuteranopia');
    setValue(getModeInfo('deuteranopia').defaultValue);
    setSpeed(1);
    setLoop(false);
    setSide(false);
    setTime(0);
    setStatus('Reset: mode, strength, speed and layout are back to their defaults.');
  };

  const finishRecording = useCallback(async () => {
    const current = recordingRef.current;
    if (!current) return;
    recordingRef.current = null;
    setRecording(false);
    videoRef.current?.pause();
    try {
      const blob = await current.stop();
      setResult({ blob, mode });
      setStatus(`Recording finished: ${(blob.size / 1024 / 1024).toFixed(2)} MB WebM ready to download.`);
    } catch (failure) {
      setStatus(failure instanceof Error ? failure.message : 'The recording failed.');
    }
  }, [mode]);

  const startRecording = async () => {
    const video = videoRef.current;
    const canvas = sim.outputRef.current;
    if (!video || !canvas || !support.mimeType || !active) return;
    setResult(null);
    video.pause();
    video.currentTime = 0;
    video.loop = false;
    video.playbackRate = 1;
    setSpeed(1);
    setLoop(false);
    try {
      await video.play();
      recordingRef.current = startCanvasRecording(canvas, support.mimeType);
      setRecording(true);
      setStatus('Recording at normal speed. It stops when the video ends, or press Stop recording.');
    } catch {
      setStatus('Recording could not start. The video may not be playable or recording is blocked by this browser.');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div className="min-w-0 space-y-5">
        <section className="card space-y-4 p-5">
          <h2 className="text-xl text-brand">Video</h2>
          <UploadDropzone id="studio-video" accept={VIDEO_ACCEPT} title="Choose a video" hint="MP4, WebM or MOV, up to 500 MB. It plays from your device and is never uploaded." onFile={chooseFile} error={pickError} />
          {file && <p className="break-words text-sm text-muted">{file.name} · {(file.size / 1024 / 1024).toFixed(1)} MB</p>}
        </section>
        <section className="card space-y-4 p-5">
          <h2 className="text-xl text-brand">Simulation</h2>
          <ModePicker name="studio-vid-mode" value={mode} onChange={setMode} compact />
          <ModeStrength id="studio-vid-strength" info={info} value={value} onChange={setValue} />
          <button type="button" className="btn-secondary" onClick={reset} disabled={!file || recording}>
            <Icon name="rotate" size={16} />
            Reset
          </button>
        </section>
      </div>

      <div className="min-w-0 space-y-5">
        <section className="card p-4 sm:p-6">
          {url && (
            <video
              ref={videoRef}
              src={url}
              muted
              playsInline
              loop={loop}
              preload="auto"
              aria-hidden="true"
              className="pointer-events-none absolute h-px w-px opacity-0"
              onLoadedMetadata={onMeta}
              onError={onVideoError}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onTimeUpdate={() => setTime(videoRef.current?.currentTime ?? 0)}
              onEnded={() => {
                setPlaying(false);
                if (recordingRef.current) void finishRecording();
              }}
            />
          )}
          {url ? (
            <>
              {error && (
                <Notice tone="error" title="Video problem" className="mb-4">
                  {error}
                </Notice>
              )}
              <div className={side ? 'grid gap-2 sm:grid-cols-2' : ''}>
                {side && (
                  <figure className="min-w-0">
                    <canvas ref={sim.originalRef} role="img" aria-label="Original video frame" className="block h-auto w-full rounded-xl border border-line bg-deep" />
                    <figcaption className="mt-1 text-sm text-ink">Original</figcaption>
                  </figure>
                )}
                <figure className="min-w-0">
                  <canvas ref={sim.outputRef} role="img" aria-label={`Video frame, simulated: ${label}`} className="block h-auto w-full rounded-xl border border-line bg-deep" />
                  <figcaption className="mt-1 text-sm text-ink">{label}</figcaption>
                </figure>
              </div>
              {!ready && !error && <p className="mt-3 text-sm text-muted">Loading video…</p>}

              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button type="button" className="btn-primary" onClick={togglePlay} disabled={!active || recording} aria-label={playing ? 'Pause' : 'Play'}>
                    <Icon name={playing ? 'pause' : 'play'} size={16} />
                    {playing ? 'Pause' : 'Play'}
                  </button>
                  <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
                    <input type="checkbox" className="h-5 w-5 accent-forest" checked={loop} disabled={recording} onChange={(e) => setLoop(e.target.checked)} />
                    Loop
                  </label>
                  <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
                    <input type="checkbox" className="h-5 w-5 accent-forest" checked={side} onChange={(e) => setSide(e.target.checked)} />
                    Side by side
                  </label>
                  <div className="flex items-center gap-2">
                    <label htmlFor="vid-speed" className="text-sm font-semibold text-ink">
                      Speed
                    </label>
                    <select id="vid-speed" className="field" value={speed} disabled={recording} onChange={(e) => changeSpeed(Number(e.target.value))}>
                      {PLAYBACK_SPEEDS.map((s) => (
                        <option key={s} value={s}>
                          {s}x
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <label htmlFor="vid-seek" className="text-sm font-semibold text-ink">
                      Seek
                    </label>
                    <span className="tabular text-sm text-brand">
                      {formatDuration(time)} / {formatDuration(duration)}
                    </span>
                  </div>
                  <input
                    id="vid-seek"
                    type="range"
                    min={0}
                    max={duration || 0}
                    step={0.05}
                    value={Math.min(time, duration || 0)}
                    disabled={!active || recording || duration === 0}
                    aria-valuetext={`${formatDuration(time)} of ${formatDuration(duration)}`}
                    onChange={(e) => seek(Number(e.target.value))}
                    className="mt-2 h-2 w-full cursor-pointer accent-forest disabled:opacity-50"
                  />
                  {ready && duration === 0 && <p className="mt-1 text-xs text-muted">This file does not report its length, so seeking is unavailable. Playback and export still work.</p>}
                </div>
              </div>

              <div className="mt-5 border-t border-line pt-4">
                <h3 className="text-lg text-brand">Export simulated video</h3>
                {support.supported ? (
                  <>
                    <p className="mt-1 text-sm text-muted">
                      Recording happens in real time at normal (1x) playback speed, so a 30 second video takes 30 seconds. The output is WebM, audio is not included, and it records the simulated picture only at up to 720 px high.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {!recording ? (
                        <button type="button" className="btn-accent" onClick={() => void startRecording()} disabled={!active}>
                          <Icon name="video" size={16} />
                          Record simulated video
                        </button>
                      ) : (
                        <button type="button" className="btn-coral" onClick={() => void finishRecording()}>
                          Stop recording
                        </button>
                      )}
                      {result && !recording && (
                        <button type="button" className="btn-primary" onClick={() => downloadBlob(result.blob, recordingFilename(result.mode))}>
                          <Icon name="download" size={16} />
                          Download WebM
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="mt-1 text-sm text-muted">Video export is not available in this browser: {support.reason} Preview and playback still work.</p>
                    <button type="button" className="btn-accent mt-3" disabled>
                      Record simulated video
                    </button>
                  </>
                )}
                <p role="status" aria-live="polite" className="mt-3 text-sm text-brand">
                  {recording ? 'Recording in progress…' : status}
                </p>
              </div>
            </>
          ) : (
            <p className="py-10 text-center text-muted">Choose a video to see the simulation here.</p>
          )}
        </section>
        <ScopeNotice kind="video" />
      </div>
    </div>
  );
}
