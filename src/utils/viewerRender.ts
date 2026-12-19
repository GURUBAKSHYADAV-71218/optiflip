import { ANIMALS } from '../data/animals';
import type { ViewerKey } from '../data/viewers';
import type { SimulationMode } from '../types/simulation';
import { defaultStrength } from './accessibility';
import { simulateCanvas, simulateCanvasWithMatrix } from './imageProcessor';
import { animalMatrix } from './visionModel';

/** Renders a scene through one viewer (typical vision, a human type, or an animal with a cited preview). */
export function renderViewer(source: HTMLCanvasElement, key: ViewerKey): HTMLCanvasElement | null {
  if (key === 'original') return source;
  if (key.startsWith('human:')) {
    const mode = key.slice(6) as SimulationMode;
    return simulateCanvas(source, mode, defaultStrength(mode));
  }
  const animal = ANIMALS.find((a) => a.id === key.slice(7));
  if (!animal?.preview) return null;
  return simulateCanvasWithMatrix(source, animalMatrix(animal.preview.peaksNm));
}
