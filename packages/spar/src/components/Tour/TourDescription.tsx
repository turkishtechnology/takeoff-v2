import type { ElementType } from 'react';
import { useTourStepContext } from './hooks';
import type { TourDescriptionProps } from './types';

/**
 * Description of the active step. Its id describes the content
 * (`aria-describedby`).
 */
export const TourDescription = <T extends ElementType = 'p'>({ as, ref, children, ...props }: TourDescriptionProps<T>) => {
  const Component = as || 'p';
  const { descriptionId } = useTourStepContext();

  return (
    <Component ref={ref} id={descriptionId} {...props}>
      {children}
    </Component>
  );
};

TourDescription.displayName = 'TourDescription';
