import { createContext, useContext } from 'react';
import type { MegaMenuContextValue, MegaMenuItemContextValue } from '../types';

/**
 * Context shared by the MegaMenu parts
 */
export const MegaMenuContext = createContext<MegaMenuContextValue | null>(null);

/**
 * Context shared by the parts of one MegaMenuItem
 */
export const MegaMenuItemContext = createContext<MegaMenuItemContextValue | null>(null);

/**
 * Marks the subtree of a MegaMenuContent, so a link knows it sits in a panel
 * rather than in the top-level list
 */
export const MegaMenuContentContext = createContext(false);

/**
 * Hook to access the MegaMenu context
 */
export const useMegaMenuContext = () => {
  const context = useContext(MegaMenuContext);
  if (!context) {
    throw new Error('MegaMenu components must be used within a MegaMenu');
  }
  return context;
};

/**
 * Hook to access the MegaMenuItem context
 */
export const useMegaMenuItemContext = () => {
  const context = useContext(MegaMenuItemContext);
  if (!context) {
    throw new Error('MegaMenuTrigger and MegaMenuContent must be used within a MegaMenuItem');
  }
  return context;
};
