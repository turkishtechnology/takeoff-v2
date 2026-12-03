import { useMemo, type ElementType } from 'react';
import { Sidebar as SparSidebar } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { resolveLabels } from '../../utils';

import { SidebarBase } from './base';
import { SidebarProvider } from './context';
import { DEFAULT_LABELS, DEFAULT_SIZE } from './defaults';
import type { SidebarProps } from './types';

export const Sidebar = <T extends ElementType = 'nav'>(props: SidebarProps<T>) => {
  const theme = useComponentTheme('Sidebar');
  const { rootAttrs, rest } = composeRootAttrs(SidebarBase, props as SidebarProps<'nav'>, theme, {
    stateAttrs: ({ size = DEFAULT_SIZE }) => ({ 'data-size': size }),
  });
  const { 'size': _size, 'labels': _labels, 'aria-label': ariaLabel, children, ref, ...sparProps } = rest;

  // `labels` is merged per key rather than taken from the shallow props merge:
  // defaults <- provider `defaultProps.labels` <- instance `labels`.
  const themeLabels = theme?.defaultProps?.labels;
  const labels = useMemo(() => resolveLabels(DEFAULT_LABELS, themeLabels, props.labels), [themeLabels, props.labels]);
  const contextValue = useMemo(() => ({ labels }), [labels]);

  return (
    <SidebarProvider value={contextValue}>
      <SparSidebar {...sparProps} ref={ref} {...rootAttrs} aria-label={ariaLabel ?? labels.landmark}>
        {children}
      </SparSidebar>
    </SidebarProvider>
  );
};

Sidebar.displayName = 'Sidebar';
