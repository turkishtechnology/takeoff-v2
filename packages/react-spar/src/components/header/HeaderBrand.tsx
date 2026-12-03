import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { HeaderBrandBase } from './base';
import { useHeaderOwnContext } from './context';
import type { HeaderBrandProps } from './types';

export const HeaderBrand = <T extends ElementType = 'div'>(props: HeaderBrandProps<T>) => {
  const theme = useComponentTheme('HeaderBrand');
  // Read for the boundary only: the recipe sizes parts from the root's
  // `data-size`. Rendering outside <Header> throws.
  useHeaderOwnContext('Header.Brand');

  const { rootAttrs, rest } = composeRootAttrs(HeaderBrandBase, props as HeaderBrandProps<'div'>, theme);
  const { as, children, ref, ...domProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...domProps} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

HeaderBrand.displayName = 'Header.Brand';
