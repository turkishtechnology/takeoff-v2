import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { EmptyStateIconBase } from './base';
import { useEmptyStateContext } from './context';
import type { EmptyStateIconProps } from './types';

export const EmptyStateIcon = <T extends ElementType = 'div'>(props: EmptyStateIconProps<T>) => {
  const theme = useComponentTheme('EmptyStateIcon');
  useEmptyStateContext('EmptyState.Icon');

  const { rootAttrs, rest } = composeRootAttrs(EmptyStateIconBase, props as EmptyStateIconProps<'div'>, theme);
  const { as, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component aria-hidden {...nativeProps} {...rootAttrs} ref={ref}>
      {children}
    </Component>
  );
};

EmptyStateIcon.displayName = 'EmptyState.Icon';
