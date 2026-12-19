import { ANIMALS } from './animals';
import { TIER_INFO } from './tiers';
import { getModeInfo, type SimulationMode } from '../types/simulation';

const HUMAN: SimulationMode[] = ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'];
export const PREVIEW_ANIMALS = ANIMALS.filter((a) => a.preview);

export type ViewerKey = 'original' | `human:${SimulationMode}` | `animal:${string}`;

export interface Viewer {
  key: ViewerKey;
  caption: string;
  detail: string;
  studyTo?: string;
}

/** Every way a scene can be shown here: typical human vision, human types, and animals that have a cited preview. */
export const VIEWERS: Viewer[] = [
  { key: 'original', caption: 'Typical human vision', detail: 'The scene as drawn.' },
  ...HUMAN.map((m) => ({ key: `human:${m}` as ViewerKey, caption: getModeInfo(m).label, detail: 'Human type, approximate simulation.', studyTo: `/learn/study/modes/${m}` })),
  ...PREVIEW_ANIMALS.map((a) => ({
    key: `animal:${a.id}` as ViewerKey,
    caption: a.name,
    detail: a.tier === 'A' ? `Modelled from cited receptor peaks (${TIER_INFO[a.tier].name}).` : `Indicative only (${TIER_INFO[a.tier].name}).`,
    studyTo: `/learn/study/animals/${a.id}`,
  })),
];

