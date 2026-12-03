import type { ElementType, MouseEvent } from 'react';
import { useCollapsibleContext } from '../Collapsible';
import { useSidebarContext } from './hooks';
import { ITEM_ATTRIBUTE } from './utils';
import type { SidebarSubmenuTriggerProps } from './types';

/**
 * Item-like button that shows and hides a submenu's nested items. While the
 * sidebar is collapsed a press expands the sidebar and opens the submenu, so
 * the nested items are never hidden behind an icon-only rail.
 */
export const SidebarSubmenuTrigger = <T extends ElementType = 'button'>({ as, children, onClick, ...props }: SidebarSubmenuTriggerProps<T>) => {
  const Component = as || 'button';
  const { collapsed, setCollapsed } = useSidebarContext();
  const { isOpen, open, toggle, disabled, triggerId, contentId } = useCollapsibleContext();
  const expanded = isOpen && !collapsed;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event as never);
    if (event.defaultPrevented) return;
    if (collapsed) {
      setCollapsed(false);
      open();
      return;
    }
    toggle();
  };

  return (
    <Component
      id={triggerId}
      type="button"
      {...props}
      disabled={disabled}
      {...{ [ITEM_ATTRIBUTE]: '' }}
      aria-expanded={expanded}
      aria-controls={expanded ? contentId : undefined}
      data-state={expanded ? 'open' : 'closed'}
      data-disabled={disabled ? '' : undefined}
      onClick={handleClick}
    >
      {typeof children === 'function' ? children({ isOpen: expanded, disabled }) : children}
    </Component>
  );
};

SidebarSubmenuTrigger.displayName = 'SidebarSubmenuTrigger';
