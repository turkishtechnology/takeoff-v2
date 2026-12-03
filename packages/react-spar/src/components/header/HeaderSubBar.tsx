import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { HeaderSubBarBase } from './base';
import { useHeaderOwnContext } from './context';
import type { HeaderSubBarProps } from './types';

export const HeaderSubBar = <T extends ElementType = 'div'>(props: HeaderSubBarProps<T>) => {
  const theme = useComponentTheme('HeaderSubBar');
  // Read for the boundary only: the recipe sizes parts from the root's
  // `data-size`. Rendering outside <Header> throws.
  useHeaderOwnContext('Header.SubBar');

  const { rootAttrs, rest } = composeRootAttrs(HeaderSubBarBase, props as HeaderSubBarProps<'div'>, theme);
  const { as, children, ref, ...domProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...domProps} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

HeaderSubBar.displayName = 'Header.SubBar';
