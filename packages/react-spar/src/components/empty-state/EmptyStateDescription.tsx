import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { EmptyStateDescriptionBase } from './base';
import { useEmptyStateContext } from './context';
import type { EmptyStateDescriptionProps } from './types';

export const EmptyStateDescription = <T extends ElementType = 'p'>(props: EmptyStateDescriptionProps<T>) => {
  const theme = useComponentTheme('EmptyStateDescription');
  useEmptyStateContext('EmptyState.Description');

  const { rootAttrs, rest } = composeRootAttrs(EmptyStateDescriptionBase, props as EmptyStateDescriptionProps<'p'>, theme);
  const { as, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'p') as ElementType;

  return (
    <Component {...nativeProps} {...rootAttrs} ref={ref}>
      {children}
    </Component>
  );
};

EmptyStateDescription.displayName = 'EmptyState.Description';
