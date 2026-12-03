import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { EmptyStateTitleBase } from './base';
import { useEmptyStateContext } from './context';
import type { EmptyStateTitleProps } from './types';

export const EmptyStateTitle = <T extends ElementType = 'div'>(props: EmptyStateTitleProps<T>) => {
  const theme = useComponentTheme('EmptyStateTitle');
  useEmptyStateContext('EmptyState.Title');

  const { rootAttrs, rest } = composeRootAttrs(EmptyStateTitleBase, props as EmptyStateTitleProps<'div'>, theme);
  const { as, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...nativeProps} {...rootAttrs} ref={ref}>
      {children}
    </Component>
  );
};

EmptyStateTitle.displayName = 'EmptyState.Title';
