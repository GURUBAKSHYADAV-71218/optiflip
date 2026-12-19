import { getModeInfo, type SimulationMode } from '../types/simulation';
import { ACHROMATOPSIA, blendMatrix, severityMatrix, type Matrix3 } from './colorMatrices';

/** Anything with an RGBA byte buffer, including ImageData. */
export interface PixelBuffer {
  data: Uint8ClampedArray;
}

/** sRGB (0-255) -> linear light (0-1), precomputed once. */
const SRGB_TO_LINEAR = (() => {
  const table = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const c = i / 255;
    table[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }
  return table;
})();

/** Linear light (0-1, quantised to 4096 steps) -> sRGB (0-255), precomputed once. */
const ENCODE_STEPS = 4095;
const LINEAR_TO_SRGB = (() => {
  const table = new Uint8ClampedArray(ENCODE_STEPS + 1);
  for (let i = 0; i <= ENCODE_STEPS; i++) {
    const l = i / ENCODE_STEPS;
    const c = l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055;
    table[i] = Math.round(c * 255);
  }
  return table;
})();

/**
 * Returns the matrix to apply for a mode and strength (0-1), or null when the
 * output should equal the input.
 *  - Anomalous trichromacy modes: strength is Machado severity.
 *  - Dichromacy and achromatopsia modes: strength blends with the original.
 */
export function simulationMatrix(mode: SimulationMode, strength: number): Matrix3 | null {
  const info = getModeInfo(mode);
  const value = Math.min(1, Math.max(0, strength));
  if (info.kind === 'reference' || value <= 0) return null;
  switch (info.kind) {
    case 'anomalous':
      return severityMatrix(info.family!, value);
    case 'dichromacy':
      return blendMatrix(severityMatrix(info.family!, 1), value);
    case 'monochromacy':
      return blendMatrix(ACHROMATOPSIA, value);
    default:
      return null;
  }
}

/**
 * Transforms every pixel of `src` into `dst` (same dimensions).
 * Pixels are linearised, multiplied by the matrix, clamped to the displayable
 * range and re-encoded. Lookup tables keep the per-pixel cost low.
 */
export function processFrame(src: PixelBuffer, dst: PixelBuffer, matrix: Matrix3 | null): void {
  const input = src.data;
  const output = dst.data;

  if (!matrix) {
    output.set(input);
    return;
  }

  const [m0, m1, m2, m3, m4, m5, m6, m7, m8] = matrix;
  const toLinear = SRGB_TO_LINEAR;
  const toSrgb = LINEAR_TO_SRGB;

  for (let i = 0; i < input.length; i += 4) {
    const r = toLinear[input[i]];
    const g = toLinear[input[i + 1]];
    const b = toLinear[input[i + 2]];

    let lr = m0 * r + m1 * g + m2 * b;
    let lg = m3 * r + m4 * g + m5 * b;
    let lb = m6 * r + m7 * g + m8 * b;

    lr = lr < 0 ? 0 : lr > 1 ? 1 : lr;
    lg = lg < 0 ? 0 : lg > 1 ? 1 : lg;
    lb = lb < 0 ? 0 : lb > 1 ? 1 : lb;

    output[i] = toSrgb[(lr * ENCODE_STEPS + 0.5) | 0];
    output[i + 1] = toSrgb[(lg * ENCODE_STEPS + 0.5) | 0];
    output[i + 2] = toSrgb[(lb * ENCODE_STEPS + 0.5) | 0];
    output[i + 3] = input[i + 3];
  }
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

/**
 * Paints a red-to-violet hue strip through the same transform used on camera
 * frames, so each mode can show how the visible spectrum shifts.
 */
export function drawSpectrum(canvas: HTMLCanvasElement, mode: SimulationMode, intensity: number): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width, height } = canvas;
  const src = ctx.createImageData(width, height);
  const dst = ctx.createImageData(width, height);

  for (let x = 0; x < width; x++) {
    const [r, g, b] = hslToRgb((x / (width - 1)) * 300, 0.9, 0.5);
    for (let y = 0; y < height; y++) {
      const i = (y * width + x) * 4;
      src.data[i] = r;
      src.data[i + 1] = g;
      src.data[i + 2] = b;
      src.data[i + 3] = 255;
    }
  }

  processFrame(src, dst, simulationMatrix(mode, intensity));
  ctx.putImageData(dst, 0, 0);
}

/** Simulates a single sRGB color (0-255 per channel). */
export function simulateRgb(rgb: readonly [number, number, number], mode: SimulationMode, strength: number): [number, number, number] {
  const src = { data: new Uint8ClampedArray([rgb[0], rgb[1], rgb[2], 255]) };
  const dst = { data: new Uint8ClampedArray(4) };
  processFrame(src, dst, simulationMatrix(mode, strength));
  return [dst.data[0], dst.data[1], dst.data[2]];
}

/** Applies an explicit linear-RGB matrix to a single sRGB color (0-255 per channel). */
export function simulateWithMatrix(rgb: readonly [number, number, number], matrix: Matrix3 | null): [number, number, number] {
  const src = { data: new Uint8ClampedArray([rgb[0], rgb[1], rgb[2], 255]) };
  const dst = { data: new Uint8ClampedArray(4) };
  processFrame(src, dst, matrix);
  return [dst.data[0], dst.data[1], dst.data[2]];
}

/** Returns a new canvas holding the simulated version of `source`. The source is not modified. */
export function simulateCanvas(source: HTMLCanvasElement, mode: SimulationMode, strength: number): HTMLCanvasElement {
  return simulateCanvasWithMatrix(source, simulationMatrix(mode, strength));
}

/** Like simulateCanvas, but with an explicit matrix (used by the Animal Vision Lab). */
export function simulateCanvasWithMatrix(source: HTMLCanvasElement, matrix: Matrix3 | null): HTMLCanvasElement {
  const output = document.createElement('canvas');
  output.width = source.width;
  output.height = source.height;
  const sourceCtx = source.getContext('2d');
  const outputCtx = output.getContext('2d');
  if (!sourceCtx || !outputCtx) return output;
  const input = sourceCtx.getImageData(0, 0, source.width, source.height);
  const result = outputCtx.createImageData(source.width, source.height);
  processFrame(input, result, matrix);
  outputCtx.putImageData(result, 0, 0);
  return output;
}

/**
 * Times the CPU pixel transform on a synthetic frame. Measures processing only
 * (no camera, no canvas upload), so it is an upper bound on achievable FPS.
 */
export function benchmarkProcessing(width: number, height: number, iterations: number): { msPerFrame: number } {
  const size = width * height * 4;
  const src = { data: new Uint8ClampedArray(size) };
  const dst = { data: new Uint8ClampedArray(size) };
  let seed = 12345;
  for (let i = 0; i < size; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    src.data[i] = seed >>> 24;
  }
  const matrix = simulationMatrix('deuteranopia', 1);
  processFrame(src, dst, matrix); // warm-up
  const start = performance.now();
  for (let i = 0; i < iterations; i++) processFrame(src, dst, matrix);
  return { msPerFrame: (performance.now() - start) / iterations };
}
