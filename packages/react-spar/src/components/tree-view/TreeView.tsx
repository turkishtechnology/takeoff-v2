import { useMemo, type ElementType } from 'react';
import { Tree as SparTree } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { TreeViewBase } from './base';
import { TreeViewProvider } from './context';
import { DEFAULT_SHOW_POINTER, DEFAULT_SIZE, DEFAULT_TYPE } from './defaults';
import type { TreeViewProps } from './types';

export const TreeView = <T extends ElementType = 'ul'>(props: TreeViewProps<T>) => {
  const theme = useComponentTheme('TreeView');

  // `role="tree"`, `aria-multiselectable` and `data-disabled` are Spar's; the
  // wrapper owns only the visual `size` / `type` / pointer hooks.
  const { rootAttrs, rest } = composeRootAttrs(TreeViewBase, props as TreeViewProps<'ul'>, theme, {
    stateAttrs: ({ size = DEFAULT_SIZE, type = DEFAULT_TYPE, showPointer = DEFAULT_SHOW_POINTER }) => ({
      'data-size': size,
      'data-type': type,
      'data-pointer': showPointer ? '' : undefined,
    }),
  });

  const { size = DEFAULT_SIZE, type: _type, showPointer: _showPointer, children, ref, ...sparProps } = rest;

  const contextValue = useMemo(() => ({ size }), [size]);

  return (
    <TreeViewProvider value={contextValue}>
      <SparTree {...sparProps} ref={ref} {...rootAttrs}>
        {children}
      </SparTree>
    </TreeViewProvider>
  );
};

TreeView.displayName = 'TreeView';
