import { useSyncExternalStore } from 'react';
import { getPassport, subscribePassport, type Passport } from '../lib/passport';

/** Reads the locally stored Vision Passport and re-renders when it changes. */
export function usePassport(): Passport {
  return useSyncExternalStore(subscribePassport, getPassport, getPassport);
}
