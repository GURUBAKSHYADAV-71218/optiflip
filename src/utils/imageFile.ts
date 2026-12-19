import { createCanvas } from './canvas';

export const ACCEPTED_TYPES = ['image/png', 'image/jpeg'] as const;
export const MAX_FILE_BYTES = 20 * 1024 * 1024;
/** Longest side, in pixels, of the working copy. Larger images are downscaled to limit memory use. */
export const MAX_DIMENSION = 2048;

interface FileLike {
  type: string;
  size: number;
  name?: string;
}

/** Returns an error message, or null when the file is acceptable. */
export function validateImageFile(file: FileLike): string | null {
  const type = file.type.toLowerCase();
  const byExtension = /\.(png|jpe?g)$/i.test(file.name ?? '');
  const typeOk = (ACCEPTED_TYPES as readonly string[]).includes(type) || (type === '' && byExtension);
  if (!typeOk) return 'Unsupported file type. Choose a PNG or JPEG image.';
  if (file.size === 0) return 'That file is empty.';
  if (file.size > MAX_FILE_BYTES) {
    return `That file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is ${MAX_FILE_BYTES / 1024 / 1024} MB.`;
  }
  return null;
}

/** Scales (w, h) down so the longest side is at most `max`, preserving aspect ratio. Never upscales. */
export function fitWithin(width: number, height: number, max: number): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= max) return { width, height };
  const scale = max / longest;
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export interface LoadedImage {
  canvas: HTMLCanvasElement;
  name: string;
  originalWidth: number;
  originalHeight: number;
  downscaled: boolean;
}

async function decode(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; release: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return { source: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() };
    } catch {
      // fall through to the <img> path
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return { source: image, width: image.naturalWidth, height: image.naturalHeight, release: () => URL.revokeObjectURL(url) };
  } catch {
    URL.revokeObjectURL(url);
    throw new Error('This image could not be read. It may be corrupted.');
  }
}

/** Decodes a validated file into a canvas, entirely in the browser. */
export async function loadImageToCanvas(file: File): Promise<LoadedImage> {
  const decoded = await decode(file);
  try {
    const size = fitWithin(decoded.width, decoded.height, MAX_DIMENSION);
    const canvas = createCanvas(size.width, size.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available in this browser.');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(decoded.source, 0, 0, size.width, size.height);
    return {
      canvas,
      name: file.name,
      originalWidth: decoded.width,
      originalHeight: decoded.height,
      downscaled: size.width !== decoded.width || size.height !== decoded.height,
    };
  } finally {
    decoded.release();
  }
}
