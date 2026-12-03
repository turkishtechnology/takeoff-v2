import type { ElementType } from 'react';
import { Collapsible } from '../Collapsible';
import type { CollapsibleProps } from '../Collapsible/types';
import { useSidebarContext } from './hooks';
import type { SidebarSubmenuProps } from './types';

/**
 * An entry that discloses nested items, built on `Collapsible`. While the
 * sidebar is collapsed its content stays hidden (and `data-state` reads
 * `closed`) whatever the open state is.
 */
export const SidebarSubmenu = <T extends ElementType = 'div'>(props: SidebarSubmenuProps<T>) => {
  useSidebarContext();
  return <Collapsible {...(props as CollapsibleProps<T>)} />;
};

SidebarSubmenu.displayName = 'SidebarSubmenu';
