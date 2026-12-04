import type { ElementType, MouseEvent } from 'react';
import { useTourContext } from './hooks';
import { useTourNavigation } from './useTourNavigation';
import type { TourNextProps } from './types';

/**
 * Moves to the next step. On the last step it finishes the tour (`onFinish`,
 * then `onOpenChange(false, 'finish')`) and carries `data-last`.
 */
export const TourNext = <T extends ElementType = 'button'>({ as, ref, onClick, children, ...props }: TourNextProps<T>) => {
  const { next } = useTourContext();
  const state = useTourNavigation();

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) next();
  };

  const Component = as || 'button';
  // A plain element, not Spar's Button: a wrapper can pass its own button
  // component as `as` without nesting two activation handlers.
  const buttonProps = {
    ref,
    type: Component === 'button' ? ('button' as const) : undefined,
    'data-tour-next': '',
    'data-last': state.isLast ? '' : undefined,
    ...props,
    'onClick': handleClick,
  };

  return <Component {...buttonProps}>{typeof children === 'function' ? children(state) : children}</Component>;
};

TourNext.displayName = 'TourNext';
