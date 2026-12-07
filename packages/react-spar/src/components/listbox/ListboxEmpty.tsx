import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { ListboxEmptyBase } from './base';
import { useListboxOwnContext } from './context';
import type { ListboxEmptyProps } from './types';

/**
 * What the listbox shows when there is nothing to list — render it instead of
 * `Listbox.Content`. Announced politely, so a screen-reader user hears that a
 * search emptied the list.
 */
export const ListboxEmpty = <T extends ElementType = 'div'>(props: ListboxEmptyProps<T>) => {
  const theme = useComponentTheme('ListboxEmpty');
  useListboxOwnContext('Listbox.Empty');
  const { rootAttrs, rest } = composeRootAttrs(ListboxEmptyBase, props as ListboxEmptyProps<'div'>, theme);
  const { as, children, ref, ...native } = rest;
  const Component = as ?? 'div';

  return (
    <Component role="status" aria-live="polite" {...native} ref={ref} {...rootAttrs}>
      {children}
    </Component>
  );
};

ListboxEmpty.displayName = 'Listbox.Empty';
