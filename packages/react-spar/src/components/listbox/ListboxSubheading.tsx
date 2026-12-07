import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { ListboxSubheadingBase } from './base';
import { useListboxOwnContext } from './context';
import type { ListboxSubheadingProps } from './types';

export const ListboxSubheading = <T extends ElementType = 'div'>(props: ListboxSubheadingProps<T>) => {
  const theme = useComponentTheme('ListboxSubheading');
  useListboxOwnContext('Listbox.Subheading');
  const { rootAttrs, rest } = composeRootAttrs(ListboxSubheadingBase, props as ListboxSubheadingProps<'div'>, theme);
  const { as, children, ref, ...native } = rest;
  const Component = as ?? 'div';

  return (
    <Component {...native} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

ListboxSubheading.displayName = 'Listbox.Subheading';
