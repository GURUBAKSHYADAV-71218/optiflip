import { useEffect, useState } from 'react';
import { CREDITS_URL, type PhotoCredit } from '../data/images';

let cached: Promise<Record<string, PhotoCredit>> | null = null;

function load(): Promise<Record<string, PhotoCredit>> {
  if (!cached) {
    cached = fetch(CREDITS_URL)
      .then((r) => (r.ok ? r.json() : {}))
      .then((j) => (j && typeof j === 'object' ? (j as Record<string, PhotoCredit>) : {}))
      .catch(() => ({}));
  }
  return cached;
}

/** Photo credits written by `npm run images`. Empty until photographs have been downloaded. */
export function useCredits(): Record<string, PhotoCredit> {
  const [credits, setCredits] = useState<Record<string, PhotoCredit>>({});
  useEffect(() => {
    let live = true;
    load().then((c) => live && setCredits(c));
    return () => {
      live = false;
    };
  }, []);
  return credits;
}
