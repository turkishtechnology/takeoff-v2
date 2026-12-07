import type { ElementType } from 'react';
import { createArrowComponent } from '@/utils';
import { useTourContentContext, useTourStepContext } from './hooks';
import type { TourArrowProps } from './types';

const PositionedArrow = createArrowComponent({
  displayName: 'TourArrowPositioned',
  useRootContext: useTourContentContext,
  useContentContext: useTourContentContext,
});

/**
 * Optional pointer on the edge of `TourContent` facing the target, positioned
 * by Floating UI. Renders nothing on a centered step (no target to point at).
 */
export const TourArrow = <T extends ElementType = 'svg'>(props: TourArrowProps<T>) => {
  const { target } = useTourStepContext();
  if (!target) return null;
  return <PositionedArrow {...(props as TourArrowProps<'svg'>)} />;
};

TourArrow.displayName = 'TourArrow';
