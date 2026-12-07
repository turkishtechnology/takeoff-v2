import type { ElementType, MouseEvent } from 'react';
import { useHeaderContext } from './hooks';
import type { HeaderNavLinkProps } from './types';

/**
 * Header navigation link. `active` marks the current page with
 * `aria-current="page"`. Pressing a link while the navigation menu is open
 * closes the menu, after a consumer `onClick` (`preventDefault()` there keeps
 * it open).
 */
export const HeaderNavLink = <T extends ElementType = 'a'>({ as, active = false, 'aria-current': ariaCurrent, onClick, children, ...props }: HeaderNavLinkProps<T>) => {
  const Component = as || 'a';
  const { isOpen, setOpen } = useHeaderContext();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented && isOpen) {
      setOpen(false);
    }
  };

  return (
    <Component {...props} aria-current={ariaCurrent ?? (active ? 'page' : undefined)} data-active={active ? '' : undefined} onClick={handleClick}>
      {children}
    </Component>
  );
};

HeaderNavLink.displayName = 'HeaderNavLink';
