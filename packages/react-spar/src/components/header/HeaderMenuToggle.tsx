import type { ElementType } from 'react';
import { MenuHamburgerIconOutlinedRounded } from '@takeoff-icons/react/menu-hamburger';
import { HeaderMenuToggle as SparHeaderMenuToggle } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { HeaderMenuToggleBase } from './base';
import { useHeaderOwnContext } from './context';
import { DEFAULT_MENU_TOGGLE_LABEL } from './defaults';
import type { HeaderMenuToggleProps } from './types';

export const HeaderMenuToggle = <T extends ElementType = 'button'>(props: HeaderMenuToggleProps<T>) => {
  const theme = useComponentTheme('HeaderMenuToggle');
  useHeaderOwnContext('Header.MenuToggle');

  const { rootAttrs, rest } = composeRootAttrs(HeaderMenuToggleBase, props as HeaderMenuToggleProps<'button'>, theme);
  const { 'aria-label': ariaLabel, children, ref, ...sparProps } = rest;

  return (
    // An empty label falls back to the default so the icon button keeps a name.
    <SparHeaderMenuToggle {...sparProps} aria-label={ariaLabel || DEFAULT_MENU_TOGGLE_LABEL} ref={ref} {...rootAttrs}>
      {children ?? <MenuHamburgerIconOutlinedRounded aria-hidden="true" focusable="false" />}
    </SparHeaderMenuToggle>
  );
};

HeaderMenuToggle.displayName = 'Header.MenuToggle';
