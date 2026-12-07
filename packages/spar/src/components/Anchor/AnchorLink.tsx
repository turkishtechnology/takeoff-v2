import { useEffect, type ElementType, type MouseEvent } from 'react';
import { useAnchorContext } from './hooks';
import type { AnchorLinkProps } from './types';
import { isFragmentHref } from './utils';

/**
 * Link to an in-page section. While its section is current it carries
 * `aria-current="location"` (unless `aria-current` is passed) and
 * `data-active`.
 *
 * A press scrolls to the section instead of jumping, after a consumer
 * `onClick` (`preventDefault()` there cancels it). Modified clicks (new tab,
 * new window) and non-fragment hrefs keep the browser's own behaviour.
 */
export const AnchorLink = <T extends ElementType = 'a'>({ as, href, disabled = false, 'aria-current': ariaCurrent, onClick, children, ...props }: AnchorLinkProps<T>) => {
  const Component = as || 'a';
  const { value, registerLink, unregisterLink, scrollTo } = useAnchorContext();
  const isFragment = isFragmentHref(href);
  const isActive = isFragment && !disabled && value === href;

  useEffect(() => {
    if (!isFragment || disabled) return undefined;
    registerLink(href);
    return () => unregisterLink(href);
  }, [href, isFragment, disabled, registerLink, unregisterLink]);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
    if (event.defaultPrevented || !isFragment) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (scrollTo(href)) {
      event.preventDefault();
    }
  };

  return (
    <Component
      {...props}
      href={disabled ? undefined : href}
      role={disabled && !('role' in props) ? 'link' : props.role}
      aria-disabled={disabled ? true : props['aria-disabled']}
      aria-current={ariaCurrent ?? (isActive ? 'location' : undefined)}
      data-active={isActive ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      onClick={handleClick}
    >
      {children}
    </Component>
  );
};

AnchorLink.displayName = 'AnchorLink';
