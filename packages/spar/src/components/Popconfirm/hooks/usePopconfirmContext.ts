import { createContext, useContext } from 'react';
import type { PopconfirmContextValue } from '../types';

export const PopconfirmContext = createContext<PopconfirmContextValue | null>(null);

/**
 * Hook to access Popconfirm state and actions. Must be used within a Popconfirm.
 *
 * @throws Error if used outside of a Popconfirm
 */
export const usePopconfirmContext = (): PopconfirmContextValue => {
  const context = useContext(PopconfirmContext);
  if (!context) {
    throw new Error('Popconfirm components must be used within Popconfirm');
  }
  return context;
};
