import { useMemo, type ElementType } from 'react';
import { Listbox as SparListbox } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { resolveLabels } from '../../utils';

import { ListboxBase } from './base';
import { ListboxProvider } from './context';
import { DEFAULT_LABELS, DEFAULT_SIZE } from './defaults';
import type { ListboxProps } from './types';

export const Listbox = <T extends ElementType = 'div'>(props: ListboxProps<T>) => {
  const theme = useComponentTheme('Listbox');
  const { rootAttrs, rest } = composeRootAttrs(ListboxBase, props as ListboxProps<'div'>, theme, {
    stateAttrs: ({ size = DEFAULT_SIZE }) => ({ 'data-size': size }),
  });
  const { size: _size, labels: _labels, children, ref, ...sparProps } = rest;

  // `labels` is merged per key rather than taken from the shallow props merge:
  // defaults <- provider `defaultProps.labels` <- instance `labels`.
  const themeLabels = theme?.defaultProps?.labels;
  const labels = useMemo(() => resolveLabels(DEFAULT_LABELS, themeLabels, props.labels), [themeLabels, props.labels]);
  const contextValue = useMemo(() => ({ labels }), [labels]);

  return (
    <ListboxProvider value={contextValue}>
      <SparListbox {...sparProps} ref={ref} {...rootAttrs}>
        {children}
      </SparListbox>
    </ListboxProvider>
  );
};

Listbox.displayName = 'Listbox';
