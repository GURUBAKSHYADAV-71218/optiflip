import { useCallback, useState } from 'react';
import { getModeInfo, type SimulationMode } from '../types/simulation';

/** A mode plus its strength value (0-100). Switching mode resets the strength to that mode's default. */
export function useModeState(initial: SimulationMode = 'deuteranopia') {
  const [mode, setModeRaw] = useState<SimulationMode>(initial);
  const [value, setValue] = useState(getModeInfo(initial).defaultValue);

  const setMode = useCallback((next: SimulationMode) => {
    setModeRaw(next);
    setValue(getModeInfo(next).defaultValue);
  }, []);

  return { mode, value, setMode, setValue, info: getModeInfo(mode) };
}
