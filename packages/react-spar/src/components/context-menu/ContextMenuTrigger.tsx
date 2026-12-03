import type { ElementType } from 'react';
import { ContextMenuTrigger as SparContextMenuTrigger } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { ContextMenuTriggerBase } from './base';
import type { ContextMenuTriggerProps } from './types';

export const ContextMenuTrigger = <T extends ElementType = 'div'>(props: ContextMenuTriggerProps<T>) => {
  const theme = useComponentTheme('ContextMenuTrigger');

  const { rootAttrs, rest } = composeRootAttrs(ContextMenuTriggerBase, props as ContextMenuTriggerProps<'div'>, theme);
  const { children, ref, ...sparProps } = rest;

  return (
    <SparContextMenuTrigger {...sparProps} {...rootAttrs} ref={ref}>
      {children}
    </SparContextMenuTrigger>
  );
};

ContextMenuTrigger.displayName = 'ContextMenu.Trigger';
