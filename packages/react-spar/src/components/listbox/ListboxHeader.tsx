import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { ListboxHeaderBase } from './base';
import { useListboxOwnContext } from './context';
import { DEFAULT_HEADER_TYPE } from './defaults';
import type { ListboxHeaderProps } from './types';

export const ListboxHeader = <T extends ElementType = 'div'>(props: ListboxHeaderProps<T>) => {
  const theme = useComponentTheme('ListboxHeader');
  useListboxOwnContext('Listbox.Header');
  const { rootAttrs, rest } = composeRootAttrs(ListboxHeaderBase, props as ListboxHeaderProps<'div'>, theme, {
    stateAttrs: ({ type = DEFAULT_HEADER_TYPE }) => ({ 'data-type': type }),
  });
  const { as, type: _type, children, ref, ...native } = rest;
  const Component = as ?? 'div';

  return (
    <Component {...native} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

ListboxHeader.displayName = 'Listbox.Header';
