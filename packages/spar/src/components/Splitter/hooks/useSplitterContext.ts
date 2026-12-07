import { createContext, useContext } from 'react';
import type { SplitterContextValue, SplitterHandleContextValue } from '../types';

/**
 * Context shared by the Splitter parts
 */
export const SplitterContext = createContext<SplitterContextValue | null>(null);

/**
 * Hook to access the Splitter context
 */
export const useSplitterContext = () => {
  const context = useContext(SplitterContext);
  if (!context) {
    throw new Error('Splitter components must be used within a Splitter');
  }
  return context;
};

/**
 * Context shared by a SplitterHandle's parts
 */
export const SplitterHandleContext = createContext<SplitterHandleContextValue | null>(null);

/**
 * Hook to access the enclosing SplitterHandle: its position, disabled and
 * dragging state, and the collapse trigger actions
 */
export const useSplitterHandleContext = () => {
  const context = useContext(SplitterHandleContext);
  if (!context) {
    throw new Error('SplitterSeparator and SplitterCollapseTrigger must be used within a SplitterHandle');
  }
  return context;
};
