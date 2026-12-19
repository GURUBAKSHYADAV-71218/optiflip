import { ANIMAL_BY_ID, type Animal } from './animals';
import { animalMatrix, receptorResponse } from '../utils/visionModel';
import type { Matrix3 } from '../utils/colorMatrices';

/**
 * How an animal's page shows "how it sees".
 *  model    the animal's own two sourced cone peaks (dog, horse, cat, honeybee)
 *  stand-in another species' data, always labelled as a stand-in
 *  channels what each sourced receptor class catches, one grey image per class (3+ classes cannot be drawn in colour on a screen)
 *  none     nothing honest can be drawn; the page says why
 */
export type ViewKind = 'model' | 'stand-in' | 'channels' | 'none';

export interface ChannelSpec {
  label: string;
  peakNm: number;
  matrix: Matrix3;
}

export interface AnimalView {
  kind: ViewKind;
  /** The species whose data drives the view (the animal itself for model and channels). */
  basisId: string;
  basisName: string;
  matrix: Matrix3 | null;
  channels: ChannelSpec[];
  headline: string;
  note: string;
}

/** Stand-ins chosen by closest relative, only where the animal's own entry gives no usable peaks. Every one is labelled on screen. */
const STAND_IN: Record<string, { basisId: string; reason: string }> = {
  tiger: { basisId: 'cat', reason: 'No tiger receptor data was found. The domestic cat is the closest catalogued relative.' },
  bumblebee: { basisId: 'honeybee', reason: 'No bumblebee receptor data was verified. The honeybee is the closest catalogued relative.' },
  deer: { basisId: 'dog', reason: 'The source says deer have two cone types (a short and a middle one) but gives no peaks. The dog is the nearest two-cone mammal with sourced peaks.' },
  cattle: { basisId: 'dog', reason: 'The source says cattle have two cone types but gives no peaks. The dog is the nearest two-cone mammal with sourced peaks.' },
  rabbit: { basisId: 'dog', reason: 'The source lists a short and a middle cone for rabbits but gives no peaks. The dog is the nearest two-cone mammal with sourced peaks.' },
  squirrel: { basisId: 'dog', reason: 'The source lists two cone types for ground squirrels but gives no peaks. The dog is the nearest two-cone mammal with sourced peaks.' },
  rat: { basisId: 'mouse', reason: 'No rat peaks were verified. The house mouse is the closest catalogued rodent with sourced peaks.' },
  eagle: { basisId: 'pigeon', reason: 'No eagle receptor data was verified. Birds share the same cone families, and the pigeon is the nearest catalogued bird with sourced peaks.' },
};

/** Sourced, visible-range cone peaks a screen can say something about. Rods, UV and category-only entries are left out. */
export function visibleConePeaks(animal: Animal): { label: string; peakNm: number }[] {
  return animal.receptors
    .filter((r): r is typeof r & { peakNm: number } => r.peakNm !== null && r.peakNm >= 400 && r.peakNm <= 700 && !/rod|uv/i.test(r.label))
    .map((r) => ({ label: r.label, peakNm: r.peakNm }));
}

/** Greyscale matrix: every output channel is the receptor's response to the three display primaries. */
export function channelMatrix(peakNm: number): Matrix3 {
  const w = receptorResponse(peakNm);
  return [...w, ...w, ...w];
}

function channelsFor(animal: Animal): ChannelSpec[] {
  return visibleConePeaks(animal).map((r) => ({ label: r.label, peakNm: r.peakNm, matrix: channelMatrix(r.peakNm) }));
}

export function resolveAnimalView(animal: Animal): AnimalView {
  const own = animal.preview ? animalMatrix(animal.preview.peaksNm) : null;
  if (animal.preview && own) {
    return { kind: 'model', basisId: animal.id, basisName: animal.name, matrix: own, channels: [], headline: `${animal.name} (modelled)`, note: animal.preview.note };
  }
  const standIn = STAND_IN[animal.id];
  const basis = standIn ? ANIMAL_BY_ID[standIn.basisId] : undefined;
  if (standIn && basis) {
    const basisMatrix = basis.preview ? animalMatrix(basis.preview.peaksNm) : null;
    if (basisMatrix) {
      return { kind: 'stand-in', basisId: basis.id, basisName: basis.name, matrix: basisMatrix, channels: [], headline: `${animal.name}: ${basis.name} stand-in`, note: `${standIn.reason} This is a stand-in, not measured ${animal.name.toLowerCase()} vision.` };
    }
    const channels = channelsFor(basis);
    if (channels.length > 0) {
      return { kind: 'stand-in', basisId: basis.id, basisName: basis.name, matrix: null, channels, headline: `${animal.name}: ${basis.name} stand-in`, note: `${standIn.reason} The receptor channels shown are the ${basis.name.toLowerCase()}'s, as a stand-in, not measured ${animal.name.toLowerCase()} vision.` };
    }
  }
  const channels = channelsFor(animal);
  if (channels.length > 0) {
    return { kind: 'channels', basisId: animal.id, basisName: animal.name, matrix: null, channels, headline: `${animal.name}: what each receptor class catches`, note: 'A screen has three colour primaries, so it cannot show a view with more classes in true colour. Each grey image shows how strongly one sourced receptor class would respond to the photo. Ultraviolet and rods are not shown.' };
  }
  return { kind: 'none', basisId: animal.id, basisName: animal.name, matrix: null, channels: [], headline: 'No view offered', note: animal.uncertainty };
}
