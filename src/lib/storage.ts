/**
 * Thin wrapper over localStorage. Every call is guarded: storage can be blocked, full or disabled
 * (private windows, site-data settings), and the app must keep working without it.
 */
export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // nothing to do
  }
}

/** Keys OptiFlip uses in this browser. The Privacy page lists exactly these. */
export const STORAGE_KEYS = {
  passport: 'optiflip.passport.v1',
} as const;
