import { SIMULATION_MODE_IDS } from '../types/simulation';
import { normalizeHex } from '../utils/colorMath';
import { readStorage, removeStorage, STORAGE_KEYS, writeStorage } from './storage';

/** Bump when the saved shape changes, and add a migration in `migrate`. */
export const PASSPORT_VERSION = 1;
export const MAX_SAVED_PALETTES = 30;
export const MAX_COLORS_PER_PALETTE = 24;

export interface SavedPalette {
  id: string;
  name: string;
  colors: string[];
  savedAt: string;
}

export interface QuestResult {
  score: number;
  total: number;
  completedAt: string;
}

export type ThemeChoice = 'system' | 'light' | 'dark';
export const THEME_CHOICES: readonly ThemeChoice[] = ['system', 'light', 'dark'];
export const MAX_NAME_LENGTH = 24;

export interface Passport {
  app: 'OptiFlip';
  schemaVersion: number;
  updatedAt: string;
  preferences: { mode: string; severity: number; theme: ThemeChoice; displayName: string; sidebarHidden: boolean };
  favouriteAnimals: string[];
  savedPalettes: SavedPalette[];
  quest: Record<string, QuestResult>;
}

export function emptyPassport(now = new Date()): Passport {
  return {
    app: 'OptiFlip',
    schemaVersion: PASSPORT_VERSION,
    updatedAt: now.toISOString(),
    preferences: { mode: 'deuteranopia', severity: 50, theme: 'system', displayName: '', sidebarHidden: false },
    favouriteAnimals: [],
    savedPalettes: [],
    quest: {},
  };
}

/** Keeps a display name short, single-line and free of control characters. */
export function cleanName(value: string): string {
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH);
}

export type ValidationResult = { ok: true; passport: Passport } | { ok: false; errors: string[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Upgrades older saved shapes. Only version 1 exists so far; unknown future versions are rejected. */
function migrate(raw: Record<string, unknown>): Record<string, unknown> | null {
  const version = raw.schemaVersion;
  if (version === PASSPORT_VERSION) return raw;
  return null;
}

/** Validates untrusted input (an imported file or stored text) and returns a clean, bounded Passport. */
export function validatePassport(input: unknown, now = new Date()): ValidationResult {
  const errors: string[] = [];
  if (!isRecord(input)) return { ok: false, errors: ['The file is not a Vision Passport (expected a JSON object).'] };
  if (input.app !== 'OptiFlip') errors.push('This file was not exported from OptiFlip.');
  if (typeof input.schemaVersion !== 'number') errors.push('The file has no schema version.');
  else if (input.schemaVersion > PASSPORT_VERSION) errors.push(`This file is from a newer version (v${input.schemaVersion}). Update OptiFlip to import it.`);
  const raw = errors.length === 0 ? migrate(input) : null;
  if (errors.length === 0 && !raw) errors.push(`Unsupported schema version ${String(input.schemaVersion)}.`);
  if (!raw) return { ok: false, errors };

  const result = emptyPassport(now);

  if (isRecord(raw.preferences)) {
    const { mode, severity, theme, displayName, sidebarHidden } = raw.preferences;
    if (typeof sidebarHidden === 'boolean') result.preferences.sidebarHidden = sidebarHidden;
    if (typeof theme === 'string' && (THEME_CHOICES as readonly string[]).includes(theme)) result.preferences.theme = theme as ThemeChoice;
    if (typeof displayName === 'string') result.preferences.displayName = cleanName(displayName);
    if (typeof mode === 'string' && (SIMULATION_MODE_IDS as readonly string[]).includes(mode)) result.preferences.mode = mode;
    else if (mode !== undefined) errors.push('Preferences: unknown simulation mode.');
    if (typeof severity === 'number' && Number.isFinite(severity)) result.preferences.severity = Math.min(100, Math.max(0, Math.round(severity)));
    else if (severity !== undefined) errors.push('Preferences: severity must be a number.');
  }

  if (Array.isArray(raw.favouriteAnimals)) {
    result.favouriteAnimals = raw.favouriteAnimals.filter((v): v is string => typeof v === 'string' && /^[a-z0-9-]{1,40}$/.test(v)).slice(0, 60);
  } else if (raw.favouriteAnimals !== undefined) errors.push('favouriteAnimals must be a list.');

  if (Array.isArray(raw.savedPalettes)) {
    for (const item of raw.savedPalettes.slice(0, MAX_SAVED_PALETTES)) {
      if (!isRecord(item) || typeof item.name !== 'string' || !Array.isArray(item.colors)) {
        errors.push('A saved palette was skipped because it is malformed.');
        continue;
      }
      const colors = item.colors
        .map((c) => (typeof c === 'string' ? normalizeHex(c) : null))
        .filter((c): c is string => c !== null)
        .slice(0, MAX_COLORS_PER_PALETTE);
      if (colors.length === 0) {
        errors.push(`Palette "${item.name.slice(0, 40)}" has no valid colors and was skipped.`);
        continue;
      }
      result.savedPalettes.push({
        id: typeof item.id === 'string' && item.id ? item.id.slice(0, 40) : `p-${result.savedPalettes.length + 1}`,
        name: item.name.slice(0, 60) || 'Untitled palette',
        colors,
        savedAt: typeof item.savedAt === 'string' ? item.savedAt.slice(0, 40) : now.toISOString(),
      });
    }
  } else if (raw.savedPalettes !== undefined) errors.push('savedPalettes must be a list.');

  if (isRecord(raw.quest)) {
    for (const [key, value] of Object.entries(raw.quest).slice(0, 50)) {
      if (!/^[a-z0-9-]{1,40}$/.test(key) || !isRecord(value)) continue;
      const { score, total, completedAt } = value;
      if (typeof score === 'number' && typeof total === 'number' && total > 0 && total <= 100 && score >= 0 && score <= total) {
        result.quest[key] = { score: Math.round(score), total: Math.round(total), completedAt: typeof completedAt === 'string' ? completedAt.slice(0, 40) : now.toISOString() };
      }
    }
  } else if (raw.quest !== undefined) errors.push('quest must be an object.');

  // Recoverable problems are reported but do not block the import.
  if (typeof raw.updatedAt === 'string') result.updatedAt = raw.updatedAt.slice(0, 40);
  return errors.some((e) => /not exported|newer|schema|JSON object|Unsupported/.test(e)) ? { ok: false, errors } : { ok: true, passport: result };
}

export function parsePassportText(text: string): ValidationResult {
  try {
    return validatePassport(JSON.parse(text));
  } catch {
    return { ok: false, errors: ['The file is not valid JSON.'] };
  }
}

export function exportPassportText(passport: Passport): string {
  return JSON.stringify({ ...passport, exportedAt: new Date().toISOString() }, null, 2);
}

// ---- A tiny external store, so any component can read and update the Passport. ----
let current: Passport | null = null;
const listeners = new Set<() => void>();

function load(): Passport {
  const text = readStorage(STORAGE_KEYS.passport);
  if (text) {
    const parsed = parsePassportText(text);
    if (parsed.ok) return parsed.passport;
  }
  return emptyPassport();
}

export function getPassport(): Passport {
  if (!current) current = load();
  return current;
}

export function subscribePassport(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Replaces the Passport, saves it, and tells subscribers. Returns false if the browser refused to save. */
export function setPassport(next: Passport): boolean {
  current = { ...next, updatedAt: new Date().toISOString() };
  const saved = writeStorage(STORAGE_KEYS.passport, JSON.stringify(current));
  listeners.forEach((listener) => listener());
  return saved;
}

export function updatePassport(change: (draft: Passport) => Passport): boolean {
  return setPassport(change(getPassport()));
}

export function clearPassport(): void {
  removeStorage(STORAGE_KEYS.passport);
  current = emptyPassport();
  listeners.forEach((listener) => listener());
}

/** True when anything has been saved (used to avoid showing an empty passport as "filled"). */
export function passportHasData(p: Passport): boolean {
  return p.favouriteAnimals.length > 0 || p.savedPalettes.length > 0 || Object.keys(p.quest).length > 0;
}
