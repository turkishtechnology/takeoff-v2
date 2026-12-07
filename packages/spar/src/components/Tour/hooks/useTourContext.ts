import { createContext, useContext } from 'react';
import type { TourContentContextValue, TourContextValue, TourStepContextValue } from '../types';

/**
 * Context shared by every Tour part.
 */
export const TourContext = createContext<TourContextValue | null>(null);

/**
 * Context provided by the active TourStep.
 */
export const TourStepContext = createContext<TourStepContextValue | null>(null);

/**
 * Context provided by TourContent to TourArrow.
 */
export const TourContentContext = createContext<TourContentContextValue | null>(null);

/**
 * Hook to access the Tour context: open state, active step, step count and
 * the navigation actions.
 */
export const useTourContext = () => {
  const context = useContext(TourContext);
  if (!context) {
    throw new Error('Tour components must be used within a Tour');
  }
  return context;
};

/**
 * Hook to access the active step. Must be used within a TourStep.
 */
export const useTourStepContext = () => {
  const context = useContext(TourStepContext);
  if (!context) {
    throw new Error('TourContent must be used within a TourStep');
  }
  return context;
};

/**
 * Hook to access the content placement. Must be used within TourContent.
 */
export const useTourContentContext = () => {
  const context = useContext(TourContentContext);
  if (!context) {
    throw new Error('TourArrow must be used within TourContent');
  }
  return context;
};
