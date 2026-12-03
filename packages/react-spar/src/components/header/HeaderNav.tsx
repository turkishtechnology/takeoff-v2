import type { ElementType } from 'react';
import { HeaderNav as SparHeaderNav } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { HeaderNavBase } from './base';
import { useHeaderOwnContext } from './context';
import { DEFAULT_NAV_LABEL, DEFAULT_NAV_VARIANT } from './defaults';
import type { HeaderNavProps } from './types';

export const HeaderNav = <T extends ElementType = 'nav'>(props: HeaderNavProps<T>) => {
  const theme = useComponentTheme('HeaderNav');
  useHeaderOwnContext('Header.Nav');

  const { rootAttrs, rest } = composeRootAttrs(HeaderNavBase, props as HeaderNavProps<'nav'>, theme, {
    stateAttrs: ({ variant = DEFAULT_NAV_VARIANT }) => ({ 'data-variant': variant }),
  });
  const { 'variant': _variant, 'aria-label': ariaLabel, children, ref, ...sparProps } = rest;

  return (
    // An empty label falls back to the default so the landmark keeps a name.
    <SparHeaderNav {...sparProps} aria-label={ariaLabel || DEFAULT_NAV_LABEL} ref={ref} {...rootAttrs}>
      {children}
    </SparHeaderNav>
  );
};

HeaderNav.displayName = 'Header.Nav';
