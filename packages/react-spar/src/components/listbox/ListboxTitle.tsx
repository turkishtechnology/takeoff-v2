import type { ElementType } from 'react';
import { ListboxLabel as SparListboxLabel } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { ListboxTitleBase } from './base';
import { useListboxOwnContext } from './context';
import type { ListboxTitleProps } from './types';

export const ListboxTitle = <T extends ElementType = 'div'>(props: ListboxTitleProps<T>) => {
  const theme = useComponentTheme('ListboxTitle');
  useListboxOwnContext('Listbox.Title');
  const { rootAttrs, rest } = composeRootAttrs(ListboxTitleBase, props as ListboxTitleProps<'div'>, theme);
  const { children, ref, ...spar } = rest;

  return (
    <SparListboxLabel {...spar} ref={ref} {...rootAttrs}>
      {children}
    </SparListboxLabel>
  );
};

ListboxTitle.displayName = 'Listbox.Title';
