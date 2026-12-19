/** Case-insensitive match of every whitespace-separated word of `query` against the haystack parts. */
export function matchesQuery(query: string, parts: readonly string[]): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = parts.join(' ').toLowerCase();
  return words.every((word) => haystack.includes(word));
}
