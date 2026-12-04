import { useContext, type ElementType, type MouseEvent } from 'react';
import { HeaderContext } from '../Header/hooks';
import { MegaMenuContentContext, useMegaMenuContext } from './hooks';
import { NAV_ATTRIBUTE } from './focus';
import type { MegaMenuLinkProps } from './types';

/**
 * Link in a panel, or a top-level item with no panel. `active` marks the
 * current page with `aria-current="page"`. Pressing a link closes the open
 * panel and, inside a `Header`, the header's collapsed navigation menu, after
 * a consumer `onClick` (`preventDefault()` there keeps both open). A disabled
 * link drops `href` and ignores presses.
 */
export const MegaMenuLink = <T extends ElementType = 'a'>({
  as,
  active = false,
  disabled = false,
  href,
  'aria-current': ariaCurrent,
  onClick,
  children,
  ...props
}: MegaMenuLinkProps<T>) => {
  const Component = as || 'a';
  const { setValue } = useMegaMenuContext();
  const inPanel = useContext(MegaMenuContentContext);
  const header = useContext(HeaderContext);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
    if (event.defaultPrevented) {
      return;
    }
    setValue('');
    if (header?.isOpen) {
      header.setOpen(false);
    }
  };

  return (
    <Component
      {...props}
      href={disabled ? undefined : href}
      aria-current={ariaCurrent ?? (active ? 'page' : undefined)}
      aria-disabled={disabled ? true : undefined}
      data-active={active ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      {...(!inPanel && { [NAV_ATTRIBUTE]: '' })}
      onClick={handleClick}
    >
      {children}
    </Component>
  );
};

MegaMenuLink.displayName = 'MegaMenuLink';
