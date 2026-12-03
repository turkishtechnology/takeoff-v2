import { useCallback, useId, useMemo, type ElementType, type KeyboardEvent } from 'react';
import { useControlledState } from '../../hooks';
import { SidebarContext } from './hooks';
import { ITEM_ATTRIBUTE, getNavigableItems } from './utils';
import type { SidebarContextValue, SidebarProps } from './types';

const NAVIGATION_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End'];

/**
 * Root of a sidebar navigation. Owns the collapsed state (controlled or
 * uncontrolled) and renders the navigation landmark. Arrow Up / Down move
 * focus between its items and Home / End jump to the first and last one; Tab
 * keeps the native order.
 */
export const Sidebar = <T extends ElementType = 'nav'>({
  as,
  children,
  'id': providedId,
  'aria-label': ariaLabel = 'Sidebar',
  'collapsed': collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  onKeyDown,
  ...props
}: SidebarProps<T>) => {
  const Component = as || 'nav';
  const generatedId = useId();
  const sidebarId = providedId ?? generatedId;
  const [collapsedState, setCollapsed] = useControlledState<boolean>(collapsedProp, defaultCollapsed, onCollapsedChange);
  const collapsed = collapsedState ?? false;

  const toggle = useCallback(() => setCollapsed(!collapsed), [collapsed, setCollapsed]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event as KeyboardEvent<HTMLElement & HTMLAnchorElement>);
    if (event.defaultPrevented || !NAVIGATION_KEYS.includes(event.key)) return;
    // Only items move focus: arrows keep their meaning inside a search field or
    // any other control placed in the sidebar.
    const target = event.target as HTMLElement;
    if (!target.hasAttribute(ITEM_ATTRIBUTE)) return;
    const items = getNavigableItems(event.currentTarget);
    const index = items.indexOf(target);
    const last = items.length - 1;
    const next = { ArrowDown: Math.min(index + 1, last), ArrowUp: Math.max(index - 1, 0), Home: 0, End: last }[event.key]!;
    event.preventDefault();
    items[next]?.focus();
  };

  const contextValue = useMemo<SidebarContextValue>(() => ({ collapsed, setCollapsed, toggle, sidebarId }), [collapsed, setCollapsed, toggle, sidebarId]);

  return (
    <SidebarContext.Provider value={contextValue}>
      <Component
        {...props}
        id={sidebarId}
        aria-label={ariaLabel}
        data-state={collapsed ? 'collapsed' : 'expanded'}
        data-collapsed={collapsed ? '' : undefined}
        onKeyDown={handleKeyDown}
      >
        {children}
      </Component>
    </SidebarContext.Provider>
  );
};

Sidebar.displayName = 'Sidebar';
