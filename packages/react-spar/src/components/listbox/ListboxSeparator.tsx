import type { ElementType } from 'react';
import { ListboxSeparator as SparListboxSeparator } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { ListboxSeparatorBase } from './base';
import { useListboxOwnContext } from './context';
import type { ListboxSeparatorProps } from './types';

export const ListboxSeparator = <T extends ElementType = 'div'>(props: ListboxSeparatorProps<T>) => {
  const theme = useComponentTheme('ListboxSeparator');
  useListboxOwnContext('Listbox.Separator');
  const { rootAttrs, rest } = composeRootAttrs(ListboxSeparatorBase, props as ListboxSeparatorProps<'div'>, theme);
  const { ref, ...spar } = rest;

  return <SparListboxSeparator {...spar} ref={ref} {...rootAttrs} />;
};

ListboxSeparator.displayName = 'Listbox.Separator';
