import { createCanvas } from './canvas';
import { SCENE_HEIGHT, SCENE_WIDTH, renderScene } from './scenes';

/** Built-in scenes that have a real photograph. Test charts and interface mock-ups stay generated, on purpose. */
export const SCENE_PHOTO: Readonly<Record<string, string>> = {
  traffic: '/images/scenes/traffic-lights.jpg',
  flowers: '/images/scenes/flower-meadow.jpg',
  landscape: '/images/scenes/lake-forest.jpg',
  savanna: '/images/scenes/savanna.jpg',
  everyday: '/images/scenes/fruit-market.jpg',
  parrot: '/images/scenes/parrot-macaw.jpg',
  sunset: '/images/scenes/sunset-wetland.jpg',
};

/** Vertical focus (0 top, 1 bottom) used when a tall photograph is cropped to the scene shape. */
const SCENE_FOCUS: Readonly<Record<string, number>> = { traffic: 0.38, savanna: 0.9, landscape: 0.55, flowers: 0.6, parrot: 0.3, sunset: 0.5 };

export function photoUrlForScene(id: string): string | undefined {
  return SCENE_PHOTO[id];
}

/** Loads an image from this site and returns it cropped (cover) to the scene size. Rejects when the file is missing. */
export function loadPhotoCanvas(url: string, width = SCENE_WIDTH, height = SCENE_HEIGHT, focusY = 0.5): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext('2d');
      if (!ctx || !img.naturalWidth) return reject(new Error('Canvas is not available.'));
      const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.drawImage(img, (width - w) / 2, (height - h) * focusY, w, h);
      resolve(canvas);
    };
    img.onerror = () => reject(new Error('Photo not found.'));
    img.src = url;
  });
}

const cache = new Map<string, Promise<HTMLCanvasElement | null>>();

/** The real photograph for a scene as a canvas, or null when it has none (or it has not been downloaded). */
export function loadScenePhoto(id: string): Promise<HTMLCanvasElement | null> {
  const url = SCENE_PHOTO[id];
  if (!url) return Promise.resolve(null);
  let hit = cache.get(id);
  if (!hit) {
    const focus = SCENE_FOCUS[id] ?? 0.5;
    hit = loadPhotoCanvas(url, SCENE_WIDTH, SCENE_HEIGHT, focus)
      .catch(() => loadPhotoCanvas(url.replace('/images/', '/images/preview/'), SCENE_WIDTH, SCENE_HEIGHT, focus))
      .catch(() => null);
    cache.set(id, hit);
  }
  return hit;
}

export { renderScene };
