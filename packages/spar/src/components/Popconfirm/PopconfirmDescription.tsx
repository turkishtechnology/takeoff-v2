import { useEffect, type ElementType } from 'react';
import { usePopconfirmContext } from './hooks';
import type { PopconfirmDescriptionProps } from './types';

/**
 * Optional detail under the title. Its id (`${id}-description`) describes the content.
 */
export const PopconfirmDescription = <T extends ElementType = 'p'>({ as, ...props }: PopconfirmDescriptionProps<T>) => {
  const Component = as || 'p';
  const { descriptionId, registerDescription } = usePopconfirmContext();

  useEffect(() => registerDescription(), [registerDescription]);

  return <Component id={descriptionId} {...props} />;
};

PopconfirmDescription.displayName = 'PopconfirmDescription';
