import type { ElementType } from 'react';
import { ContextMenuContent as SparContextMenuContent } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { ContextMenuContentBase } from './base';
import { useContextMenuOwnContext } from './context';
import type { ContextMenuContentProps } from './types';

export const ContextMenuContent = <T extends ElementType = 'div'>(props: ContextMenuContentProps<T>) => {
  const theme = useComponentTheme('ContextMenuContent');
  const { size } = useContextMenuOwnContext('ContextMenu.Content');

  // Portalled outside the root, so the size is re-emitted for the recipe.
  const { rootAttrs, rest } = composeRootAttrs(ContextMenuContentBase, props as ContextMenuContentProps<'div'>, theme, {
    stateAttrs: () => ({ 'data-size': size }),
  });
  const { children, ref, ...sparProps } = rest;

  return (
    <SparContextMenuContent {...sparProps} {...rootAttrs} ref={ref}>
      {children}
    </SparContextMenuContent>
  );
};

ContextMenuContent.displayName = 'ContextMenu.Content';
