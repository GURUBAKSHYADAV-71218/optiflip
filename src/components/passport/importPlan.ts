import { MAX_SAVED_PALETTES, type Passport, type QuestResult, type SavedPalette } from '../../lib/passport';

export type ImportMode = 'merge' | 'replace';

export interface ImportPlan {
  /** The Passport that would be saved if the person confirms. */
  next: Passport;
  /** Plain-language lines describing what will change. */
  lines: string[];
  /** False when applying would change nothing. */
  changes: boolean;
}

const MAX_FAVOURITES = 60;

function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

function paletteKey(p: SavedPalette): string {
  return `${p.name}|${p.colors.join(',')}`;
}

function ratio(r: QuestResult): number {
  return r.total > 0 ? r.score / r.total : 0;
}

/** Works out the effect of importing `incoming` into `current`. Pure: nothing is saved here. */
export function planImport(current: Passport, incoming: Passport, mode: ImportMode): ImportPlan {
  if (mode === 'replace') {
    const lines = [
      `Everything stored now (${plural(current.savedPalettes.length, 'palette')}, ${plural(current.favouriteAnimals.length, 'favourite animal')}, ${plural(Object.keys(current.quest).length, 'quest result')}) will be replaced.`,
      `The file contains ${plural(incoming.savedPalettes.length, 'palette')}, ${plural(incoming.favouriteAnimals.length, 'favourite animal')} and ${plural(Object.keys(incoming.quest).length, 'quest result')}.`,
      `Preferences will be set to ${incoming.preferences.mode} at ${incoming.preferences.severity}%.`,
    ];
    return { next: { ...incoming, quest: { ...incoming.quest } }, lines, changes: JSON.stringify(stable(current)) !== JSON.stringify(stable(incoming)) };
  }

  const lines: string[] = [];

  const favourites = current.favouriteAnimals.slice();
  let addedFav = 0;
  for (const id of incoming.favouriteAnimals) {
    if (!favourites.includes(id) && favourites.length < MAX_FAVOURITES) {
      favourites.push(id);
      addedFav += 1;
    }
  }
  lines.push(`Favourite animals: ${plural(addedFav, 'new favourite')} added.`);

  const palettes = current.savedPalettes.slice();
  const ids = new Set(palettes.map((p) => p.id));
  const keys = new Set(palettes.map(paletteKey));
  let addedPal = 0;
  let duplicates = 0;
  let overLimit = 0;
  for (const p of incoming.savedPalettes) {
    if (ids.has(p.id) || keys.has(paletteKey(p))) {
      duplicates += 1;
      continue;
    }
    if (palettes.length >= MAX_SAVED_PALETTES) {
      overLimit += 1;
      continue;
    }
    palettes.push(p);
    ids.add(p.id);
    keys.add(paletteKey(p));
    addedPal += 1;
  }
  let palLine = `Saved palettes: ${plural(addedPal, 'new palette')} added`;
  if (duplicates > 0) palLine += `, ${plural(duplicates, 'duplicate')} skipped`;
  if (overLimit > 0) palLine += `, ${overLimit} skipped because the limit is ${MAX_SAVED_PALETTES} palettes`;
  lines.push(`${palLine}.`);

  const quest: Record<string, QuestResult> = { ...current.quest };
  let questUpdates = 0;
  for (const [id, result] of Object.entries(incoming.quest)) {
    const existing = quest[id];
    if (!existing || ratio(result) > ratio(existing)) {
      quest[id] = result;
      questUpdates += 1;
    }
  }
  lines.push(`Quest results: ${plural(questUpdates, 'result')} added or improved (the better score is kept for each quest).`);
  lines.push('Preferences stay as they are on this device.');

  const next: Passport = { ...current, favouriteAnimals: favourites, savedPalettes: palettes, quest };
  return { next, lines, changes: addedFav + addedPal + questUpdates > 0 };
}

/** Drops the timestamp so two Passports can be compared by content. */
function stable(p: Passport) {
  return { preferences: p.preferences, favouriteAnimals: p.favouriteAnimals, savedPalettes: p.savedPalettes, quest: p.quest };
}
