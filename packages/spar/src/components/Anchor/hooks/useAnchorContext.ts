import { createContext, useContext } from 'react';
import type { AnchorContextValue } from '../types';

/**
 * Context shared by the Anchor parts
 */
export const AnchorContext = createContext<AnchorContextValue | null>(null);

/**
 * Hook to access the Anchor context
 */
export const useAnchorContext = () => {
  const context = useContext(AnchorContext);
  if (!context) {
    throw new Error('Anchor components must be used within an Anchor');
  }
  return context;
};
