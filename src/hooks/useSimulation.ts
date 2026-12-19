import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { Matrix3 } from '../utils/colorMatrices';
import { processFrame } from '../utils/imageProcessor';
import type { FramePair } from '../utils/snapshot';

interface Options {
  videoRef: RefObject<HTMLVideoElement>;
  active: boolean;
  /** The linear-RGB matrix to apply, or null for the original image. */
  matrix: Matrix3 | null;
  compare: boolean;
  /** Target processing height in pixels. The effective height never exceeds the camera's. */
  targetHeight: number;
}

export interface SimulationStats {
  /** Frames processed per second, measured over the last second. */
  fps: number | null;
  /** Average time spent drawing, transforming and presenting one frame, in milliseconds. */
  frameMs: number | null;
  width: number;
  height: number;
  sourceWidth: number;
  sourceHeight: number;
}

const EMPTY_STATS: SimulationStats = { fps: null, frameMs: null, width: 0, height: 0, sourceWidth: 0, sourceHeight: 0 };

/**
 * Runs the video -> canvas -> pixel transform loop on the CPU (Canvas 2D).
 * Mode, strength, layout and target resolution live in refs, so changing them
 * never restarts the camera or the loop, and nothing re-renders React per frame
 * (stats update about once per second).
 */
export function useSimulation({ videoRef, active, matrix, compare, targetHeight }: Options) {
  const outputRef = useRef<HTMLCanvasElement>(null);
  const originalRef = useRef<HTMLCanvasElement>(null);
  const sourceRef = useRef<HTMLCanvasElement | null>(null);
  const settingsRef = useRef<{ matrix: Matrix3 | null; compare: boolean; targetHeight: number }>({
    matrix,
    compare,
    targetHeight,
  });
  const dirtyRef = useRef(true);
  const [stats, setStats] = useState<SimulationStats>(EMPTY_STATS);

  useEffect(() => {
    settingsRef.current = { matrix, compare, targetHeight };
    dirtyRef.current = true;
  }, [matrix, compare, targetHeight]);

  useEffect(() => {
    const output = outputRef.current;
    const video = videoRef.current;

    if (!active) {
      output?.getContext('2d')?.clearRect(0, 0, output.width, output.height);
      setStats(EMPTY_STATS);
      return;
    }
    if (!video || !output) return;

    const source = sourceRef.current ?? (sourceRef.current = document.createElement('canvas'));
    const sourceCtx = source.getContext('2d', { willReadFrequently: true });
    const outputCtx = output.getContext('2d');
    if (!sourceCtx || !outputCtx) return;

    let frameId = 0;
    let lastVideoTime = -1;
    let width = 0;
    let height = 0;
    let srcW = 0;
    let srcH = 0;
    let outImage: ImageData | null = null;
    let processed = 0;
    let busyMs = 0;
    let windowStart = performance.now();

    const render = (now: number) => {
      frameId = requestAnimationFrame(render);

      if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || video.videoWidth === 0) return;
      // Skip when the camera has not produced a new frame, unless settings changed.
      if (video.currentTime === lastVideoTime && !dirtyRef.current) return;
      lastVideoTime = video.currentTime;
      dirtyRef.current = false;

      const began = performance.now();
      const targetH = Math.max(1, Math.min(settingsRef.current.targetHeight, video.videoHeight));
      const scale = targetH / video.videoHeight;
      const w = Math.max(1, Math.round(video.videoWidth * scale));
      const h = Math.max(1, Math.round(video.videoHeight * scale));
      if (w !== width || h !== height || video.videoWidth !== srcW || video.videoHeight !== srcH) {
        width = w;
        height = h;
        srcW = video.videoWidth;
        srcH = video.videoHeight;
        source.width = w;
        source.height = h;
        output.width = w;
        output.height = h;
        outImage = new ImageData(w, h);
        setStats((previous) => ({ ...previous, width: w, height: h, sourceWidth: srcW, sourceHeight: srcH }));
      }
      if (!outImage) return;

      sourceCtx.drawImage(video, 0, 0, w, h);
      const frame = sourceCtx.getImageData(0, 0, w, h);
      processFrame(frame, outImage, settingsRef.current.matrix);
      outputCtx.putImageData(outImage, 0, 0);

      const original = originalRef.current;
      if (settingsRef.current.compare && original) {
        if (original.width !== w || original.height !== h) {
          original.width = w;
          original.height = h;
        }
        original.getContext('2d')?.drawImage(source, 0, 0);
      }

      processed += 1;
      busyMs += performance.now() - began;
      const elapsed = now - windowStart;
      if (elapsed >= 1000) {
        const fps = Math.round((processed * 1000) / elapsed);
        const frameMs = busyMs / processed;
        setStats((previous) => ({ ...previous, fps, frameMs }));
        processed = 0;
        busyMs = 0;
        windowStart = now;
      }
    };

    frameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frameId);
  }, [active, videoRef]);

  /** The latest original frame and its simulated counterpart, from the same loop pass. */
  const captureFrames = useCallback((): FramePair | null => {
    const source = sourceRef.current;
    const simulated = outputRef.current;
    if (!active || !source || !simulated || source.width === 0) return null;
    return { original: source, simulated };
  }, [active]);

  return { outputRef, originalRef, stats, captureFrames };
}
