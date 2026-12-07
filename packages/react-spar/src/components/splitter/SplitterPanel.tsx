import type { ElementType } from 'react';
import { SplitterPanel as SparSplitterPanel } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { SplitterPanelBase } from './base';
import { useSplitterOwnContext } from './context';
import type { SplitterPanelProps } from './types';

export const SplitterPanel = <T extends ElementType = 'div'>(props: SplitterPanelProps<T>) => {
  const theme = useComponentTheme('SplitterPanel');
  useSplitterOwnContext('Splitter.Panel');

  // The inline `flex` size and `data-collapsed` are Spar's.
  const { rootAttrs, rest } = composeRootAttrs(SplitterPanelBase, props as SplitterPanelProps<'div'>, theme);
  const { children, ref, ...sparProps } = rest;

  return (
    <SparSplitterPanel {...sparProps} ref={ref} {...rootAttrs}>
      {children}
    </SparSplitterPanel>
  );
};

SplitterPanel.displayName = 'Splitter.Panel';
