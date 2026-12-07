import type { ElementType } from 'react';
import { ListboxGroupLabel as SparListboxGroupLabel } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { ListboxGroupLabelBase } from './base';
import { useListboxOwnContext } from './context';
import type { ListboxGroupLabelProps } from './types';

export const ListboxGroupLabel = <T extends ElementType = 'div'>(props: ListboxGroupLabelProps<T>) => {
  const theme = useComponentTheme('ListboxGroupLabel');
  useListboxOwnContext('Listbox.GroupLabel');
  const { rootAttrs, rest } = composeRootAttrs(ListboxGroupLabelBase, props as ListboxGroupLabelProps<'div'>, theme);
  const { children, ref, ...spar } = rest;

  return (
    <SparListboxGroupLabel {...spar} ref={ref} {...rootAttrs}>
      {children}
    </SparListboxGroupLabel>
  );
};

ListboxGroupLabel.displayName = 'Listbox.GroupLabel';
