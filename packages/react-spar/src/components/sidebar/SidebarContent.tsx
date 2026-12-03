import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { SidebarContentBase } from './base';
import { useSidebarOwnContext } from './context';
import type { SidebarContentProps } from './types';

export const SidebarContent = <T extends ElementType = 'div'>(props: SidebarContentProps<T>) => {
  const theme = useComponentTheme('SidebarContent');
  useSidebarOwnContext('Sidebar.Content');
  const { rootAttrs, rest } = composeRootAttrs(SidebarContentBase, props as SidebarContentProps<'div'>, theme);
  const { as, children, ref, ...native } = rest;
  const Component = as ?? 'div';

  return (
    <Component {...native} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

SidebarContent.displayName = 'Sidebar.Content';
