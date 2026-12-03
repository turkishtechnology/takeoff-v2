import type { ElementType } from 'react';
import { SidebarGroup as SparSidebarGroup } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { SidebarGroupBase } from './base';
import { useSidebarOwnContext } from './context';
import type { SidebarGroupProps } from './types';

export const SidebarGroup = <T extends ElementType = 'div'>(props: SidebarGroupProps<T>) => {
  const theme = useComponentTheme('SidebarGroup');
  useSidebarOwnContext('Sidebar.Group');
  const { rootAttrs, rest } = composeRootAttrs(SidebarGroupBase, props as SidebarGroupProps<'div'>, theme);
  const { children, ref, ...spar } = rest;

  return (
    <SparSidebarGroup {...spar} ref={ref} {...rootAttrs}>
      {children}
    </SparSidebarGroup>
  );
};

SidebarGroup.displayName = 'Sidebar.Group';
