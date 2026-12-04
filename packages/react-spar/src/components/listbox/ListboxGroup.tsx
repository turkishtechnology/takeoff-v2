import type { ElementType } from 'react';
import { ListboxGroup as SparListboxGroup } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { ListboxGroupBase } from './base';
import { useListboxOwnContext } from './context';
import type { ListboxGroupProps } from './types';

export const ListboxGroup = <T extends ElementType = 'div'>(props: ListboxGroupProps<T>) => {
  const theme = useComponentTheme('ListboxGroup');
  useListboxOwnContext('Listbox.Group');
  const { rootAttrs, rest } = composeRootAttrs(ListboxGroupBase, props as ListboxGroupProps<'div'>, theme);
  const { children, ref, ...spar } = rest;

  return (
    <SparListboxGroup {...spar} ref={ref} {...rootAttrs}>
      {children}
    </SparListboxGroup>
  );
};

ListboxGroup.displayName = 'Listbox.Group';
