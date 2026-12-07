import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { HeaderBarBase } from './base';
import { useHeaderOwnContext } from './context';
import type { HeaderBarProps } from './types';

export const HeaderBar = <T extends ElementType = 'div'>(props: HeaderBarProps<T>) => {
  const theme = useComponentTheme('HeaderBar');
  // Read for the boundary only: the recipe sizes parts from the root's
  // `data-size`. Rendering outside <Header> throws.
  useHeaderOwnContext('Header.Bar');

  const { rootAttrs, rest } = composeRootAttrs(HeaderBarBase, props as HeaderBarProps<'div'>, theme);
  const { as, children, ref, ...domProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...domProps} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

HeaderBar.displayName = 'Header.Bar';
