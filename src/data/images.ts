import manifest from './imageManifest.json';

/** Where a downloaded photograph lives. `npm run images` fills these in; until then the page shows a placeholder. */
export const animalPhotoUrl = (id: string, n = 1) => `/images/animals/${id}-${n}.jpg`;
export const scenePhotoUrl = (id: string) => `/images/scenes/${id}.jpg`;
export const CREDITS_URL = '/images/credits.json';

/** Where to centre each photograph when it is cropped to a tile. */
const ANIMAL_POSITION: Record<string, string> = {
  tiger: '22% 50%',
  deer: '50% 30%',
  horse: '40% 30%',
  dragonfly: '50% 14%',
  cattle: '35% 40%',
  human: '50% 40%',
  eagle: '50% 45%',
  chicken: '45% 30%',
  owl: '50% 30%',
  'shark-octopus': '50% 35%',
};
export const animalPhotoPosition = (id: string) => ANIMAL_POSITION[id] ?? 'center';

export function animalPhotoCount(id: string): number {
  const entry = (manifest.animals as Record<string, { photos: unknown[] }>)[id];
  return entry ? entry.photos.length : 0;
}

export function sceneAlt(id: string): string {
  return (manifest.scenes as Record<string, { alt: string }>)[id]?.alt ?? '';
}

export interface PhotoCredit {
  title: string;
  author: string;
  licence: string;
  licenceUrl: string;
  source: string;
}
