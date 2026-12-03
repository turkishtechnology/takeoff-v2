import type { ElementType, MouseEvent } from 'react';
import { useSidebarContext } from './hooks';
import type { SidebarTriggerProps } from './types';

/**
 * Button that collapses and expands the sidebar. `aria-expanded` is `true`
 * while the sidebar is expanded and `aria-controls` points at the root.
 */
export const SidebarTrigger = <T extends ElementType = 'button'>({ as, children, onClick, ...props }: SidebarTriggerProps<T>) => {
  const Component = as || 'button';
  const { collapsed, toggle, sidebarId } = useSidebarContext();

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event as never);
    if (!event.defaultPrevented) toggle();
  };

  return (
    <Component type="button" {...props} aria-expanded={!collapsed} aria-controls={sidebarId} data-state={collapsed ? 'collapsed' : 'expanded'} onClick={handleClick}>
      {typeof children === 'function' ? children({ collapsed }) : children}
    </Component>
  );
};

SidebarTrigger.displayName = 'SidebarTrigger';
