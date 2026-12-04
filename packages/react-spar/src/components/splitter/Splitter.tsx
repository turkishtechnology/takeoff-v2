import { useMemo, type ElementType } from 'react';
import { Splitter as SparSplitter } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { resolveLabels } from '../../utils';

import { SplitterBase } from './base';
import { SplitterProvider } from './context';
import { DEFAULT_LABELS, DEFAULT_ORIENTATION, DEFAULT_TYPE } from './defaults';
import type { SplitterProps } from './types';

export const Splitter = <T extends ElementType = 'div'>(props: SplitterProps<T>) => {
  const theme = useComponentTheme('Splitter');

  // `data-orientation` / `data-disabled` are Spar's; the wrapper owns `type`.
  const { rootAttrs, rest } = composeRootAttrs(SplitterBase, props as SplitterProps<'div'>, theme, {
    stateAttrs: ({ type = DEFAULT_TYPE }) => ({ 'data-type': type }),
  });
  const { orientation = DEFAULT_ORIENTATION, type = DEFAULT_TYPE, labels: _labels, children, ref, ...sparProps } = rest;

  // `labels` is merged per key rather than taken from the shallow props merge:
  // defaults <- provider `defaultProps.labels` <- instance `labels`.
  const themeLabels = theme?.defaultProps?.labels;
  const labels = useMemo(() => resolveLabels(DEFAULT_LABELS, themeLabels, props.labels), [themeLabels, props.labels]);
  const contextValue = useMemo(() => ({ orientation, type, labels }), [orientation, type, labels]);

  return (
    <SplitterProvider value={contextValue}>
      <SparSplitter {...sparProps} orientation={orientation} ref={ref} {...rootAttrs}>
        {children}
      </SparSplitter>
    </SplitterProvider>
  );
};

Splitter.displayName = 'Splitter';
