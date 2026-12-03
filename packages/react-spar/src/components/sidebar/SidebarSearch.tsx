import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { SidebarSearchBase } from './base';
import { useSidebarOwnContext } from './context';
import type { SidebarSearchProps } from './types';

export const SidebarSearch = <T extends ElementType = 'div'>(props: SidebarSearchProps<T>) => {
  const theme = useComponentTheme('SidebarSearch');
  useSidebarOwnContext('Sidebar.Search');
  const { rootAttrs, rest } = composeRootAttrs(SidebarSearchBase, props as SidebarSearchProps<'div'>, theme);
  const { as, children, ref, ...native } = rest;
  const Component = as ?? 'div';

  return (
    <Component role="search" {...native} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

SidebarSearch.displayName = 'Sidebar.Search';
