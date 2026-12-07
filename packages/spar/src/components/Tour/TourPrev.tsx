import type { ElementType, MouseEvent } from 'react';
import { useTourContext } from './hooks';
import { useTourNavigation } from './useTourNavigation';
import type { TourPrevProps } from './types';

/**
 * Moves to the previous step. Renders nothing on the first step.
 */
export const TourPrev = <T extends ElementType = 'button'>({ as, ref, onClick, children, ...props }: TourPrevProps<T>) => {
  const { prev } = useTourContext();
  const state = useTourNavigation();

  if (state.isFirst) return null;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) prev();
  };

  const Component = as || 'button';
  // A plain element, not Spar's Button: a wrapper can pass its own button
  // component as `as` without nesting two activation handlers.
  const buttonProps = {
    ref,
    type: Component === 'button' ? ('button' as const) : undefined,
    'data-tour-prev': '',
    ...props,
    'onClick': handleClick,
  };

  return <Component {...buttonProps}>{typeof children === 'function' ? children(state) : children}</Component>;
};

TourPrev.displayName = 'TourPrev';
