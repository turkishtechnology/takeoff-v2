import type { ElementType } from 'react';
import { SidebarGroupLabel as SparSidebarGroupLabel } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { SidebarGroupLabelBase } from './base';
import { useSidebarOwnContext } from './context';
import type { SidebarGroupLabelProps } from './types';

export const SidebarGroupLabel = <T extends ElementType = 'div'>(props: SidebarGroupLabelProps<T>) => {
  const theme = useComponentTheme('SidebarGroupLabel');
  useSidebarOwnContext('Sidebar.GroupLabel');
  const { rootAttrs, rest } = composeRootAttrs(SidebarGroupLabelBase, props as SidebarGroupLabelProps<'div'>, theme);
  const { children, ref, ...spar } = rest;

  return (
    <SparSidebarGroupLabel {...spar} ref={ref} {...rootAttrs}>
      {children}
    </SparSidebarGroupLabel>
  );
};

SidebarGroupLabel.displayName = 'Sidebar.GroupLabel';
