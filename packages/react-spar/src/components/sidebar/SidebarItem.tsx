import type { ElementType } from 'react';
import { SidebarItem as SparSidebarItem } from '@turkish-technology/spar';

import { useSlots, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { SidebarItemBase } from './base';
import { useSidebarOwnContext } from './context';
import type { SidebarItemProps } from './types';

export const SidebarItem = <T extends ElementType = 'a'>(props: SidebarItemProps<T>) => {
  const theme = useComponentTheme('SidebarItem');
  const slot = useSlots(SidebarItemBase, theme, props);
  useSidebarOwnContext('Sidebar.Item');
  const { rootAttrs, rest } = composeRootAttrs(SidebarItemBase, props as SidebarItemProps<'a'>, theme);
  const { startContent, endContent, children, ref, ...spar } = rest;

  return (
    <SparSidebarItem {...spar} ref={ref} {...rootAttrs}>
      {isRenderableNode(startContent) && <span {...slot('startContent')}>{startContent}</span>}
      <span {...slot('label')}>{children}</span>
      {isRenderableNode(endContent) && <span {...slot('endContent')}>{endContent}</span>}
    </SparSidebarItem>
  );
};

SidebarItem.displayName = 'Sidebar.Item';
