import type { ElementType, MouseEvent } from 'react';

import { buildSlotAttrs, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { Drawer } from '../drawer';

import { AppShellSidebarBase } from './base';
import { useAppShellContext } from './context';
import type { AppShellSidebarProps, AppShellSidebarSlot } from './types';

export const AppShellSidebar = <T extends ElementType = 'div'>(props: AppShellSidebarProps<T>) => {
  const theme = useComponentTheme('AppShellSidebar');
  const { narrow, labels, setSidebarOpen } = useAppShellContext('AppShell.Sidebar');

  const { rootAttrs, rest } = composeRootAttrs<AppShellSidebarProps, AppShellSidebarSlot>(AppShellSidebarBase, props as AppShellSidebarProps<'div'>, theme);
  const { as, children, ref, ...domProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  if (!narrow) {
    return (
      <Component {...domProps} ref={ref} {...rootAttrs}>
        {children}
      </Component>
    );
  }

  const layers = {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  };
  const overlayAttrs = buildSlotAttrs(AppShellSidebarBase.getSlotProps('overlay'), 'overlay' as AppShellSidebarSlot, layers);
  const drawerAttrs = buildSlotAttrs(AppShellSidebarBase.getSlotProps('drawer'), 'drawer' as AppShellSidebarSlot, layers);

  // Following a link inside the drawer navigates away from what it covers, so
  // the drawer closes. `defaultPrevented` is not a veto here: client-side
  // router links prevent the native navigation and still navigate.
  const closeOnLinkPress = (event: MouseEvent<HTMLElement>) => {
    if ((event.target as Element).closest('a[href]')) setSidebarOpen(false);
  };

  // The area stays in the DOM (hidden by the recipe below the breakpoint) so
  // its own attributes and ref survive; the drawer portals to the body.
  return (
    <Component {...domProps} ref={ref} {...rootAttrs}>
      <Drawer.Overlay {...overlayAttrs} />
      <Drawer.Panel aria-label={labels.navigation} {...drawerAttrs} onClick={closeOnLinkPress}>
        {children}
      </Drawer.Panel>
    </Component>
  );
};

AppShellSidebar.displayName = 'AppShell.Sidebar';
