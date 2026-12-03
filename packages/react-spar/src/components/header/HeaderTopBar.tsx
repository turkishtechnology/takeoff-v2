import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { HeaderTopBarBase } from './base';
import { useHeaderOwnContext } from './context';
import type { HeaderTopBarProps } from './types';

export const HeaderTopBar = <T extends ElementType = 'div'>(props: HeaderTopBarProps<T>) => {
  const theme = useComponentTheme('HeaderTopBar');
  // Read for the boundary only: the recipe sizes parts from the root's
  // `data-size`. Rendering outside <Header> throws.
  useHeaderOwnContext('Header.TopBar');

  const { rootAttrs, rest } = composeRootAttrs(HeaderTopBarBase, props as HeaderTopBarProps<'div'>, theme);
  const { as, children, ref, ...domProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...domProps} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

HeaderTopBar.displayName = 'Header.TopBar';
