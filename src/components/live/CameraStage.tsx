import type { RefObject } from 'react';
import type { CameraStatus, ViewLayout } from '../../types/simulation';
import type { SimulationStats } from '../../hooks/useSimulation';
import { cx } from '../../utils/cx';
import Icon from '../ui/Icon';

type Message = { title: string; body: string; action?: string };

export const STATUS_MESSAGES: Record<Exclude<CameraStatus, 'active' | 'requesting'>, Message> = {
  idle: {
    title: 'Camera is off',
    body: 'Press Start camera to run the simulation on your own surroundings. Your browser will ask for permission first. Nothing starts until you press the button.',
    action: 'Start camera',
  },
  denied: {
    title: 'Camera access is blocked',
    body: 'Open your browser site settings (the camera or lock icon beside the address bar), set Camera to Allow for this site, then try again.',
    action: 'Try again',
  },
  'no-device': {
    title: 'No camera found',
    body: 'Connect a webcam and make sure it is enabled in your system settings, then check again.',
    action: 'Check again',
  },
  unavailable: {
    title: 'Camera unavailable',
    body: 'Another app or browser tab may be using the camera, or it was disconnected. Close anything else using it and try again.',
    action: 'Try again',
  },
  unsupported: {
    title: 'Camera not available here',
    body: 'Camera access needs a current browser and a secure (HTTPS) page. You can still use the Image and Video Studio with files from your device.',
  },
};

interface Props {
  videoRef: RefObject<HTMLVideoElement>;
  outputRef: RefObject<HTMLCanvasElement>;
  originalRef: RefObject<HTMLCanvasElement>;
  stageRef: RefObject<HTMLDivElement>;
  startRef: RefObject<HTMLButtonElement>;
  status: CameraStatus;
  layout: ViewLayout;
  simulatedLabel: string;
  stats: SimulationStats;
  isFullscreen: boolean;
  onStart: () => void;
  onExitFullscreen: () => void;
}

export default function CameraStage({ videoRef, outputRef, originalRef, stageRef, startRef, status, layout, simulatedLabel, stats, isFullscreen, onStart, onExitFullscreen }: Props) {
  const active = status === 'active';
  const split = layout === 'split';
  const message = status === 'active' || status === 'requesting' ? null : STATUS_MESSAGES[status];

  return (
    <div ref={stageRef} className={cx('relative overflow-hidden bg-deep', isFullscreen ? 'h-full w-full' : cx('rounded-2xl border border-line', active && 'aspect-video'))}>
      {/* The source element stays mounted and playing so frames can be drawn from it. */}
      <video ref={videoRef} playsInline muted aria-hidden="true" className="pointer-events-none absolute h-px w-px opacity-0" />

      <div className={cx('grid gap-1', active ? 'absolute inset-0' : 'hidden', split ? 'grid-cols-2' : 'grid-cols-1')}>
        {split && (
          <div className="relative flex min-h-0 min-w-0 items-center justify-center">
            <canvas ref={originalRef} role="img" aria-label="Original camera view" className="max-h-full max-w-full object-contain" />
            <span className="absolute left-2 bottom-2 rounded-full bg-deep/85 px-2.5 py-1 text-xs font-semibold text-ivory">Original</span>
          </div>
        )}
        <div className="relative flex min-h-0 min-w-0 items-center justify-center">
          <canvas ref={outputRef} role="img" aria-label={`Live camera view, simulated: ${simulatedLabel}`} className="max-h-full max-w-full object-contain" />
          <span className="absolute left-2 bottom-2 rounded-full bg-deep/85 px-2.5 py-1 text-xs font-semibold text-ivory">{simulatedLabel}</span>
        </div>
      </div>

      {active && (
        <>
          <p className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-deep/85 px-3 py-1.5 text-xs font-semibold text-ivory">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-saffron" />
            Camera on
          </p>
          {isFullscreen && (
            <button type="button" onClick={onExitFullscreen} className="btn-secondary absolute right-3 top-3">
              <Icon name="minimize" size={16} />
              Exit fullscreen
            </button>
          )}
        </>
      )}

      {!active && (
        <div className="flex min-h-64 items-center justify-center bg-parchment p-4 text-center sm:p-6">
          {status === 'requesting' ? (
            <div role="status" className="max-w-sm">
              <Icon name="loader" size={32} className="mx-auto text-brand" />
              <p className="mt-3 font-display text-xl font-semibold text-brand">Starting camera…</p>
              <p className="mt-2 text-sm text-muted">If your browser asks for permission, choose Allow.</p>
            </div>
          ) : message ? (
            <div className="max-w-sm">
              <Icon name={status === 'idle' ? 'camera' : 'info'} size={32} className="mx-auto text-brand" />
              <p className="mt-3 font-display text-xl font-semibold text-brand">{message.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{message.body}</p>
              {message.action && (
                <button ref={startRef} id="live-start" type="button" onClick={onStart} className="btn-primary mt-4">
                  <Icon name="camera" size={16} />
                  {message.action}
                </button>
              )}
            </div>
          ) : null}
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {active ? `Camera on. Processing at ${stats.width} by ${stats.height}.` : ''}
      </span>
    </div>
  );
}
