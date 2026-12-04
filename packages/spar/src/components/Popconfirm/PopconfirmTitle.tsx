import { useEffect, type ElementType } from 'react';
import { usePopconfirmContext } from './hooks';
import type { PopconfirmTitleProps } from './types';

/**
 * The question asked. Its id (`${id}-title`) labels the content.
 */
export const PopconfirmTitle = <T extends ElementType = 'div'>({ as, ...props }: PopconfirmTitleProps<T>) => {
  const Component = as || 'div';
  const { titleId, registerTitle } = usePopconfirmContext();

  useEffect(() => registerTitle(), [registerTitle]);

  return <Component id={titleId} {...props} />;
};

PopconfirmTitle.displayName = 'PopconfirmTitle';
