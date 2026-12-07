import type { ElementType } from 'react';
import { ListboxContent as SparListboxContent } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { ListboxContentBase } from './base';
import { useListboxOwnContext } from './context';
import type { ListboxContentProps } from './types';

export const ListboxContent = <T extends ElementType = 'div'>(props: ListboxContentProps<T>) => {
  const theme = useComponentTheme('ListboxContent');
  useListboxOwnContext('Listbox.Content');
  const { rootAttrs, rest } = composeRootAttrs(ListboxContentBase, props as ListboxContentProps<'div'>, theme);
  const { children, ref, ...spar } = rest;

  return (
    <SparListboxContent {...spar} ref={ref} {...rootAttrs}>
      {children}
    </SparListboxContent>
  );
};

ListboxContent.displayName = 'Listbox.Content';
