import { createContext, useContext } from 'react';
import type { SliderContextValue } from '../types';

export const SliderContext = createContext<SliderContextValue | null>(null);

/**
 * Hook to access the Slider context. Must be used within a Slider.
 *
 * @returns SliderContextValue with the values, bounds, states and actions
 * @throws Error if used outside of a Slider
 */
export const useSliderContext = (): SliderContextValue => {
  const context = useContext(SliderContext);
  if (!context) {
    throw new Error('Slider components must be used within a Slider');
  }
  return context;
};
