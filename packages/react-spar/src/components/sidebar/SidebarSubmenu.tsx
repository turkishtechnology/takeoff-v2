import type { ElementType } from 'react';
import { SidebarSubmenu as SparSidebarSubmenu } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { SidebarSubmenuBase } from './base';
import { useSidebarOwnContext } from './context';
import type { SidebarSubmenuProps } from './types';

export const SidebarSubmenu = <T extends ElementType = 'div'>(props: SidebarSubmenuProps<T>) => {
  const theme = useComponentTheme('SidebarSubmenu');
  useSidebarOwnContext('Sidebar.Submenu');
  const { rootAttrs, rest } = composeRootAttrs(SidebarSubmenuBase, props as SidebarSubmenuProps<'div'>, theme);
  const { children, ref, ...spar } = rest;

  return (
    <SparSidebarSubmenu {...spar} ref={ref} {...rootAttrs}>
      {children}
    </SparSidebarSubmenu>
  );
};

SidebarSubmenu.displayName = 'Sidebar.Submenu';
