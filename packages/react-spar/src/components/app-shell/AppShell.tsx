import { useEffect, useId, useMemo, useState, type CSSProperties, type ElementType } from 'react';

import { buildSlotAttrs, composeRootAttrs } from '../../core';
import { useControllableState } from '../../hooks';
import { useComponentTheme } from '../../provider';
import { resolveLabels } from '../../utils';
import { Drawer } from '../drawer';

import { AppShellBase } from './base';
import { AppShellProvider } from './context';
import { DEFAULT_LABELS, DEFAULT_LAYOUT } from './defaults';
import type { AppShellProps, AppShellSlot } from './types';
import { useNarrowViewport } from './useNarrowViewport';

export const AppShell = <T extends ElementType = 'div'>(props: AppShellProps<T>) => {
  const theme = useComponentTheme('AppShell');
  const { rootAttrs, rest } = composeRootAttrs<AppShellProps, AppShellSlot>(AppShellBase, props as AppShellProps<'div'>, theme, {
    stateAttrs: ({ layout = DEFAULT_LAYOUT }) => ({ 'data-layout': layout }),
  });
  const { as, layout: _layout, sidebarOpen, defaultSidebarOpen = false, onSidebarOpenChange, labels: _labels, style, children, ref, ...domProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  // `labels` is merged per key rather than taken from the shallow props merge:
  // defaults <- provider `defaultProps.labels` <- instance `labels`.
  const themeLabels = theme?.defaultProps?.labels;
  const labels = useMemo(() => resolveLabels(DEFAULT_LABELS, themeLabels, props.labels), [themeLabels, props.labels]);

  const narrow = useNarrowViewport();
  const [open = false, setOpen] = useControllableState(sidebarOpen, defaultSidebarOpen, onSidebarOpenChange);

  // The drawer only exists below the breakpoint: widening the viewport puts
  // the sidebar back in the grid, so an open drawer is closed.
  useEffect(() => {
    if (!narrow && open) setOpen(false);
  }, [narrow, open, setOpen]);

  const defaultMainId = useId();
  const [mainId, setMainId] = useState<string | undefined>();
  const [headerHeight, setHeaderHeight] = useState<number | undefined>();

  const contextValue = useMemo(() => ({ labels, narrow, setSidebarOpen: setOpen, defaultMainId, setMainId, setHeaderHeight }), [labels, narrow, setOpen, defaultMainId]);

  const skipLinkAttrs = buildSlotAttrs(AppShellBase.getSlotProps('skipLink'), 'skipLink' as AppShellSlot, {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  });

  // The measured header height offsets the sticky sidebar under a sticky
  // header (`layout="header"`).
  const rootStyle = headerHeight === undefined ? style : ({ ...style, '--tk-app-shell-header-height': `${headerHeight}px` } as CSSProperties);

  return (
    <AppShellProvider value={contextValue}>
      <Drawer open={narrow && open} onOpenChange={setOpen} placement="left">
        <Component {...domProps} ref={ref} {...rootAttrs} style={rootStyle}>
          {mainId && (
            <a {...skipLinkAttrs} href={`#${mainId}`}>
              {labels.skipToContent}
            </a>
          )}
          {children}
        </Component>
      </Drawer>
    </AppShellProvider>
  );
};

AppShell.displayName = 'AppShell';
