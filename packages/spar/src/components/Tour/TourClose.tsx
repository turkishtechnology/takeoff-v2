import type { ElementType, MouseEvent } from 'react';
import { useTourContext } from './hooks';
import { useTourNavigation } from './useTourNavigation';
import type { TourCloseProps } from './types';

/**
 * Closes (skips) the tour with reason `'close'`.
 */
export const TourClose = <T extends ElementType = 'button'>({ as, ref, onClick, children, ...props }: TourCloseProps<T>) => {
  const { close } = useTourContext();
  const state = useTourNavigation();

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) close('close');
  };

  const Component = as || 'button';
  // A plain element, not Spar's Button: a wrapper can pass its own button
  // component as `as` without nesting two activation handlers.
  const buttonProps = {
    ref,
    type: Component === 'button' ? ('button' as const) : undefined,
    'data-tour-close': '',
    ...props,
    'onClick': handleClick,
  };

  return <Component {...buttonProps}>{typeof children === 'function' ? children(state) : children}</Component>;
};

TourClose.displayName = 'TourClose';
