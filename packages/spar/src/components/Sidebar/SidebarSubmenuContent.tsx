import type { ElementType } from 'react';
import { CollapsibleContent } from '../Collapsible';
import type { CollapsibleContentProps } from '../Collapsible/types';
import { useSidebarContext } from './hooks';
import type { SidebarSubmenuContentProps } from './types';

/**
 * Holds a submenu's nested items. Rendered only while the submenu is open and
 * the sidebar is expanded.
 */
export const SidebarSubmenuContent = <T extends ElementType = 'div'>(props: SidebarSubmenuContentProps<T>) => {
  const { collapsed } = useSidebarContext();
  if (collapsed) return null;
  return <CollapsibleContent {...(props as CollapsibleContentProps<T>)} />;
};

SidebarSubmenuContent.displayName = 'SidebarSubmenuContent';
