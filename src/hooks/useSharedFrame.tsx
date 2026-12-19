import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export interface SharedFrame {
  canvas: HTMLCanvasElement;
  label: string;
}

interface Value {
  frame: SharedFrame | null;
  setFrame: (frame: SharedFrame | null) => void;
}

const SharedFrameContext = createContext<Value>({ frame: null, setFrame: () => undefined });

/** Holds the latest live snapshot in memory so the Comparison Lab can reuse it. It never leaves the browser tab. */
export function SharedFrameProvider({ children }: { children: ReactNode }) {
  const [frame, setFrame] = useState<SharedFrame | null>(null);
  const value = useMemo(() => ({ frame, setFrame }), [frame]);
  return <SharedFrameContext.Provider value={value}>{children}</SharedFrameContext.Provider>;
}

export function useSharedFrame(): Value {
  return useContext(SharedFrameContext);
}
