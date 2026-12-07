import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { HeaderActionsBase } from './base';
import { useHeaderOwnContext } from './context';
import type { HeaderActionsProps } from './types';

export const HeaderActions = <T extends ElementType = 'div'>(props: HeaderActionsProps<T>) => {
  const theme = useComponentTheme('HeaderActions');
  // Read for the boundary only: the recipe sizes parts from the root's
  // `data-size`. Rendering outside <Header> throws.
  useHeaderOwnContext('Header.Actions');

  const { rootAttrs, rest } = composeRootAttrs(HeaderActionsBase, props as HeaderActionsProps<'div'>, theme);
  const { as, children, ref, ...domProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...domProps} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

HeaderActions.displayName = 'Header.Actions';
