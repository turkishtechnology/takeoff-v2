import { useMemo, type ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { EmptyStateBase } from './base';
import { EmptyStateProvider, type EmptyStateContextValue } from './context';
import { DEFAULT_SIZE, DEFAULT_TYPE } from './defaults';
import type { EmptyStateProps } from './types';

export const EmptyState = <T extends ElementType = 'div'>(props: EmptyStateProps<T>) => {
  const theme = useComponentTheme('EmptyState');

  const { rootAttrs, rest } = composeRootAttrs(EmptyStateBase, props as EmptyStateProps<'div'>, theme, {
    stateAttrs: ({ type = DEFAULT_TYPE, size = DEFAULT_SIZE }) => ({
      'data-type': type,
      'data-size': size,
    }),
  });

  const { type = DEFAULT_TYPE, size = DEFAULT_SIZE, as, children, ref, ...nativeProps } = rest;

  const contextValue = useMemo<EmptyStateContextValue>(() => ({ type, size }), [type, size]);
  const Component = (as ?? 'div') as ElementType;

  return (
    <EmptyStateProvider value={contextValue}>
      <Component {...nativeProps} {...rootAttrs} ref={ref}>
        {children}
      </Component>
    </EmptyStateProvider>
  );
};

EmptyState.displayName = 'EmptyState';
