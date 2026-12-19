import { createContext, useCallback, useContext, useMemo, useRef, type ReactNode } from 'react';

interface QuickActionsValue {
  /** The Live Lab registers this while it is mounted, so the sidebar can trigger a real snapshot. */
  registerSnapshot: (handler: (() => void) | null) => void;
  /** Runs the registered snapshot handler. Returns false when no live view is open. */
  takeSnapshot: () => boolean;
}

const QuickActionsContext = createContext<QuickActionsValue>({
  registerSnapshot: () => undefined,
  takeSnapshot: () => false,
});

export function QuickActionsProvider({ children }: { children: ReactNode }) {
  const handler = useRef<(() => void) | null>(null);
  const registerSnapshot = useCallback((next: (() => void) | null) => {
    handler.current = next;
  }, []);
  const takeSnapshot = useCallback(() => {
    if (!handler.current) return false;
    handler.current();
    return true;
  }, []);
  const value = useMemo(() => ({ registerSnapshot, takeSnapshot }), [registerSnapshot, takeSnapshot]);
  return <QuickActionsContext.Provider value={value}>{children}</QuickActionsContext.Provider>;
}

export function useQuickActions(): QuickActionsValue {
  return useContext(QuickActionsContext);
}
