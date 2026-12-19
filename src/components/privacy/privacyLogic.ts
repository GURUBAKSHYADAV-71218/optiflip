/** Pure helpers for the Privacy page. */

export function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return 'unknown size';
  if (bytes < 1024) return `${bytes} bytes`;
  return `${(bytes / 1024).toFixed(1)} KB (${bytes} bytes)`;
}

export interface StoredKey {
  key: string;
  /** Size of the stored value in bytes, or null when nothing is stored under the key. */
  bytes: number | null;
}

/** Describes the given keys using a reader (the page passes lib/storage readStorage). */
export function inspectKeys(keys: readonly string[], read: (key: string) => string | null): StoredKey[] {
  return keys.map((key) => {
    const value = read(key);
    return { key, bytes: value === null ? null : byteLength(key) + byteLength(value) };
  });
}

export type PermissionReadout = 'granted' | 'denied' | 'prompt' | 'unknown';

export function permissionReadout(state: string | null | undefined): PermissionReadout {
  return state === 'granted' || state === 'denied' || state === 'prompt' ? state : 'unknown';
}

export const PERMISSION_TEXT: Record<PermissionReadout, string> = {
  granted: 'Allowed: this site can start the camera without asking again.',
  denied: 'Blocked: the browser will not start the camera for this site until you change the setting.',
  prompt: 'Not decided: the browser will ask when you start the camera.',
  unknown: 'Unknown in this browser',
};
