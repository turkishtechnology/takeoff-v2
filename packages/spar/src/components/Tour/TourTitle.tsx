import type { ElementType } from 'react';
import { useTourStepContext } from './hooks';
import type { TourTitleProps } from './types';

/**
 * Title of the active step. Its id names the content (`aria-labelledby`).
 */
export const TourTitle = <T extends ElementType = 'h2'>({ as, ref, children, ...props }: TourTitleProps<T>) => {
  const Component = as || 'h2';
  const { titleId } = useTourStepContext();

  return (
    <Component ref={ref} id={titleId} {...props}>
      {children}
    </Component>
  );
};

TourTitle.displayName = 'TourTitle';
