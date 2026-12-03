import { createContext, useContext } from 'react';
import type { HeaderContextValue } from '../types';

/**
 * Context shared by the Header parts
 */
export const HeaderContext = createContext<HeaderContextValue | null>(null);

/**
 * Hook to access the Header context
 */
export const useHeaderContext = () => {
  const context = useContext(HeaderContext);
  if (!context) {
    throw new Error('Header components must be used within a Header');
  }
  return context;
};
