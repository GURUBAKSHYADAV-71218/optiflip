/** Pure helpers for the Performance Lab. Everything here works on measured numbers handed in by the page. */

export interface FrameSize {
  id: string;
  label: string;
  width: number;
  height: number;
}

export const FRAME_SIZES: readonly FrameSize[] = [
  { id: '480p', label: '480p', width: 854, height: 480 },
  { id: '720p', label: '720p', width: 1280, height: 720 },
  { id: '1080p', label: '1080p', width: 1920, height: 1080 },
];

/** Iterations per size (after one warm-up frame inside benchmarkProcessing). */
export const BENCH_ITERATIONS = 8;

export interface BenchResult {
  id: string;
  label: string;
  width: number;
  height: number;
  iterations: number;
  msPerFrame: number;
  /** 1000 / msPerFrame: a processing-only upper bound. */
  fpsUpperBound: number;
}

export function fpsFromMs(msPerFrame: number): number {
  return msPerFrame > 0 && Number.isFinite(msPerFrame) ? 1000 / msPerFrame : 0;
}

export function makeResult(size: FrameSize, iterations: number, msPerFrame: number): BenchResult {
  return { id: size.id, label: size.label, width: size.width, height: size.height, iterations, msPerFrame, fpsUpperBound: fpsFromMs(msPerFrame) };
}

export const FRAME_BUDGET_30_MS = 1000 / 30;
export const FRAME_BUDGET_60_MS = 1000 / 60;

/** Sentences computed from the person's own run. */
export function guidanceFor(results: readonly BenchResult[]): string[] {
  if (results.length === 0) return [];
  const lines = results.map((r) => `On this run, ${r.label} (${r.width}x${r.height}) processing took ${r.msPerFrame.toFixed(1)} ms per frame.`);
  const fits30 = results.filter((r) => r.msPerFrame <= FRAME_BUDGET_30_MS);
  const fits60 = results.filter((r) => r.msPerFrame <= FRAME_BUDGET_60_MS);
  if (fits30.length === 0) {
    lines.push('Processing alone did not fit a 30 fps budget (33.3 ms) at any size tested. Choose the lowest resolution in Live Lab.');
  } else {
    const largest = fits30[fits30.length - 1];
    lines.push(`Processing alone fit a 30 fps budget (33.3 ms) up to ${largest.label}.`);
  }
  if (fits60.length > 0) lines.push(`It also fit a 60 fps budget (16.7 ms) up to ${fits60[fits60.length - 1].label}.`);
  lines.push('Camera capture, drawing and the display add time that this test does not include, so Live Lab will show lower numbers than the upper bounds above. Other tabs and power-saving modes also change results between runs.');
  return lines;
}

export interface EnvLike {
  navigator?: { hardwareConcurrency?: number; userAgent?: string };
  devicePixelRatio?: number;
  screen?: { width?: number; height?: number };
  has: (name: string) => boolean;
  reducedMotion?: boolean | null;
}

export interface DeviceFacts {
  hardwareConcurrency: number | null;
  devicePixelRatio: number | null;
  screen: string | null;
  reducedMotion: boolean | null;
  features: Array<{ name: string; available: boolean }>;
}

export const FEATURE_NAMES = ['OffscreenCanvas', 'MediaRecorder', 'HTMLCanvasElement.captureStream', 'createImageBitmap'] as const;

function positive(n: unknown): number | null {
  return typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : null;
}

export function collectDeviceFacts(env: EnvLike): DeviceFacts {
  const w = positive(env.screen?.width);
  const h = positive(env.screen?.height);
  return {
    hardwareConcurrency: positive(env.navigator?.hardwareConcurrency),
    devicePixelRatio: positive(env.devicePixelRatio),
    screen: w && h ? `${w} x ${h} CSS px` : null,
    reducedMotion: typeof env.reducedMotion === 'boolean' ? env.reducedMotion : null,
    features: FEATURE_NAMES.map((name) => ({ name, available: env.has(name) })),
  };
}

export interface ResultsExport {
  tool: string;
  measuredAt: string;
  userAgent: string;
  note: string;
  iterationsPerSize: number;
  results: Array<{ size: string; width: number; height: number; msPerFrame: number; processingOnlyFpsUpperBound: number }>;
  device: DeviceFacts;
}

export function buildResultsJson(results: readonly BenchResult[], facts: DeviceFacts, measuredAt: string, userAgent: string): string {
  const payload: ResultsExport = {
    tool: 'OptiFlip Performance Lab',
    measuredAt,
    userAgent,
    note: 'Processing only: excludes camera capture, canvas drawing and display. Values are from one run on this device.',
    iterationsPerSize: BENCH_ITERATIONS,
    results: results.map((r) => ({
      size: r.label,
      width: r.width,
      height: r.height,
      msPerFrame: Math.round(r.msPerFrame * 100) / 100,
      processingOnlyFpsUpperBound: Math.round(r.fpsUpperBound * 10) / 10,
    })),
    device: facts,
  };
  return JSON.stringify(payload, null, 2);
}
