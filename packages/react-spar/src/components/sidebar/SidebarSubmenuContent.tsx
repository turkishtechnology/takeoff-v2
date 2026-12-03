import type { ElementType } from 'react';
import { SidebarSubmenuContent as SparSidebarSubmenuContent } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { SidebarSubmenuContentBase } from './base';
import { useSidebarOwnContext } from './context';
import type { SidebarSubmenuContentProps } from './types';

export const SidebarSubmenuContent = <T extends ElementType = 'div'>(props: SidebarSubmenuContentProps<T>) => {
  const theme = useComponentTheme('SidebarSubmenuContent');
  useSidebarOwnContext('Sidebar.SubmenuContent');
  const { rootAttrs, rest } = composeRootAttrs(SidebarSubmenuContentBase, props as SidebarSubmenuContentProps<'div'>, theme);
  const { children, ref, ...spar } = rest;

  return (
    <SparSidebarSubmenuContent {...spar} ref={ref} {...rootAttrs}>
      {children}
    </SparSidebarSubmenuContent>
  );
};

SidebarSubmenuContent.displayName = 'Sidebar.SubmenuContent';
