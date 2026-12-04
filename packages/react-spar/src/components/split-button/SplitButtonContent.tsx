import type { ElementType } from 'react';
import { DropdownMenuContent as SparDropdownMenuContent } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { SplitButtonContentBase } from './base';
import { useSplitButtonOwnContext } from './context';
import type { SplitButtonContentProps } from './types';

export const SplitButtonContent = <T extends ElementType = 'div'>(props: SplitButtonContentProps<T>) => {
  const theme = useComponentTheme('SplitButtonContent');
  const { size } = useSplitButtonOwnContext('SplitButton.Content');

  // Portalled outside the root, so the size is re-emitted for the recipe.
  const { rootAttrs, rest } = composeRootAttrs(SplitButtonContentBase, props as SplitButtonContentProps<'div'>, theme, {
    stateAttrs: () => ({ 'data-size': size }),
  });
  const { align = 'end', children, ref, ...sparProps } = rest;

  return (
    <SparDropdownMenuContent {...sparProps} {...rootAttrs} align={align} ref={ref}>
      {children}
    </SparDropdownMenuContent>
  );
};

SplitButtonContent.displayName = 'SplitButton.Content';
