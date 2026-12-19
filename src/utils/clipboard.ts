/** Copies text. Call only from a user click. Resolves false when the browser blocks clipboard access. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // blocked by permissions policy or insecure context
  }
  return false;
}
