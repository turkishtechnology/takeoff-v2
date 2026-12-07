import type { ElementType, MouseEvent } from 'react';
import { useSidebarContext } from './hooks';
import { ITEM_ATTRIBUTE } from './utils';
import type { SidebarItemProps } from './types';

/**
 * One sidebar entry, a link by default. `current` marks it as the current
 * page; `disabled` takes it out of the tab order and out of arrow-key
 * movement and cancels activation.
 */
export const SidebarItem = <T extends ElementType = 'a'>({ as, children, current = false, disabled = false, href, onClick, ...props }: SidebarItemProps<T>) => {
  const Component = as || 'a';
  useSidebarContext();
  const isNativeButton = Component === 'button';

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event as MouseEvent<HTMLAnchorElement & HTMLButtonElement>);
  };

  const disabledProps = disabled ? (isNativeButton ? { disabled: true } : { 'aria-disabled': true, 'tabIndex': -1 }) : undefined;

  return (
    <Component
      {...(isNativeButton && { type: 'button' })}
      {...props}
      {...disabledProps}
      href={disabled ? undefined : href}
      {...{ [ITEM_ATTRIBUTE]: '' }}
      aria-current={current ? 'page' : undefined}
      data-current={current ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      onClick={handleClick}
    >
      {children}
    </Component>
  );
};

SidebarItem.displayName = 'SidebarItem';
