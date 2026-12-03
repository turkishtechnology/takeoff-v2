import { createContext, useContext } from 'react';
import type { ContextMenuContextValue } from '../types';

export const ContextMenuContext = createContext<ContextMenuContextValue | null>(null);

/**
 * Hook to access ContextMenu context. Must be used within a ContextMenu.
 *
 * @throws Error if used outside of a ContextMenu
 */
export const useContextMenuContext = (): ContextMenuContextValue => {
  const context = useContext(ContextMenuContext);
  if (!context) {
    throw new Error('ContextMenuTrigger must be used within a ContextMenu');
  }
  return context;
};
