import { useEffect, type ElementType } from 'react';
import { useHeaderContext } from './hooks';
import type { HeaderNavProps } from './types';

/**
 * Navigation landmark for the header links. Carries the id the menu toggle's
 * `aria-controls` points at, and `data-state` (`open` | `closed`) so styles
 * can show it as a menu on narrow screens.
 */
export const HeaderNav = <T extends ElementType = 'nav'>({ as, children, ...props }: HeaderNavProps<T>) => {
  const Component = as || 'nav';
  const { isOpen, navId, setHasNav } = useHeaderContext();

  useEffect(() => {
    setHasNav(true);
    return () => setHasNav(false);
  }, [setHasNav]);

  return (
    <Component id={navId} {...props} data-state={isOpen ? 'open' : 'closed'}>
      {children}
    </Component>
  );
};

HeaderNav.displayName = 'HeaderNav';
