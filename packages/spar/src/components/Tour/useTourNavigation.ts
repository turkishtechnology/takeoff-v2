import { useMemo } from 'react';
import { useTourContext } from './hooks';
import type { TourNavigationRenderProps } from './types';

/**
 * Navigation state shared by the step buttons' render-prop children.
 */
export const useTourNavigation = (): TourNavigationRenderProps => {
  const { active, count } = useTourContext();
  return useMemo(() => ({ active, count, isFirst: active <= 0, isLast: active >= count - 1 }), [active, count]);
};
