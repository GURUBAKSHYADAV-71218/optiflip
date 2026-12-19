/** Helpers for the Studio video tab: file validation and in-browser WebM recording of a canvas. */

export const MAX_VIDEO_BYTES = 500 * 1024 * 1024;
export const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'] as const;
export const VIDEO_ACCEPT = ACCEPTED_VIDEO_TYPES.join(',');
export const MIME_CANDIDATES = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'] as const;
export const PLAYBACK_SPEEDS = [0.5, 1, 2] as const;

interface FileLike {
  type: string;
  size: number;
  name?: string;
}

/** Returns an error message, or null when the video file is acceptable. */
export function validateVideoFile(file: FileLike): string | null {
  const type = file.type.toLowerCase();
  const byExtension = /\.(mp4|m4v|webm|mov)$/i.test(file.name ?? '');
  const typeOk = (ACCEPTED_VIDEO_TYPES as readonly string[]).includes(type) || (type === '' && byExtension);
  if (!typeOk) return 'Unsupported file type. Choose an MP4, WebM or MOV video.';
  if (file.size === 0) return 'That file is empty.';
  if (file.size > MAX_VIDEO_BYTES) {
    return `That file is ${(file.size / 1024 / 1024).toFixed(0)} MB. The limit is ${MAX_VIDEO_BYTES / 1024 / 1024} MB.`;
  }
  return null;
}

/** First supported recording type from the candidate list, or null. */
export function pickMimeType(isTypeSupported: (type: string) => boolean, candidates: readonly string[] = MIME_CANDIDATES): string | null {
  for (const candidate of candidates) {
    try {
      if (isTypeSupported(candidate)) return candidate;
    } catch {
      // Treat a throwing probe as unsupported.
    }
  }
  return null;
}

export interface RecordingSupport {
  supported: boolean;
  mimeType: string | null;
  reason: string | null;
}

/** Feature-detects canvas capture and MediaRecorder in the current browser. */
export function detectRecordingSupport(): RecordingSupport {
  const canvasOk = typeof HTMLCanvasElement !== 'undefined' && typeof HTMLCanvasElement.prototype.captureStream === 'function';
  if (!canvasOk) return { supported: false, mimeType: null, reason: 'This browser cannot capture a canvas as a video stream (captureStream is missing).' };
  if (typeof MediaRecorder === 'undefined') return { supported: false, mimeType: null, reason: 'This browser does not provide MediaRecorder.' };
  const mimeType = pickMimeType((type) => MediaRecorder.isTypeSupported(type));
  if (!mimeType) return { supported: false, mimeType: null, reason: 'This browser cannot record WebM video.' };
  return { supported: true, mimeType, reason: null };
}

export function recordingFilename(modeId: string): string {
  return `optiflip-${modeId}-simulated.webm`;
}

/** Formats seconds as m:ss. Non-finite or negative input gives 0:00. */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export interface ActiveRecording {
  /** Stops recording and resolves with the finished blob (rejects when nothing was recorded). */
  stop: () => Promise<Blob>;
}

/** Starts recording the canvas. Every track is stopped when the recording ends. */
export function startCanvasRecording(canvas: HTMLCanvasElement, mimeType: string, fps = 30): ActiveRecording {
  const stream = canvas.captureStream(fps);
  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks: Blob[] = [];
  let finished: Promise<Blob> | null = null;

  const done = new Promise<Blob>((resolve, reject) => {
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onerror = () => {
      stream.getTracks().forEach((track) => track.stop());
      reject(new Error('The recording failed.'));
    };
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      const blob = new Blob(chunks, { type: mimeType.split(';')[0] });
      if (blob.size === 0) reject(new Error('Nothing was recorded.'));
      else resolve(blob);
    };
  });
  // Avoid an unhandled rejection when the caller never awaits stop().
  done.catch(() => undefined);

  recorder.start(250);
  return {
    stop: () => {
      if (!finished) {
        finished = done;
        if (recorder.state !== 'inactive') recorder.stop();
      }
      return finished;
    },
  };
}
