import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { EmptyStateActionsBase } from './base';
import { useEmptyStateContext } from './context';
import type { EmptyStateActionsProps } from './types';

export const EmptyStateActions = <T extends ElementType = 'div'>(props: EmptyStateActionsProps<T>) => {
  const theme = useComponentTheme('EmptyStateActions');
  useEmptyStateContext('EmptyState.Actions');

  const { rootAttrs, rest } = composeRootAttrs(EmptyStateActionsBase, props as EmptyStateActionsProps<'div'>, theme);
  const { as, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...nativeProps} {...rootAttrs} ref={ref}>
      {children}
    </Component>
  );
};

EmptyStateActions.displayName = 'EmptyState.Actions';
