import type { ElementType } from 'react';
import { CaretRightIconFilledRounded } from '@takeoff-icons/react/caret-right';
import { CheckIconOutlinedRounded } from '@takeoff-icons/react/check';
import { RemoveIconOutlinedRounded } from '@takeoff-icons/react/remove';
import { TreeItemCheckbox as SparTreeItemCheckbox, TreeItemContent as SparTreeItemContent, TreeItemIndicator as SparTreeItemIndicator } from '@turkish-technology/spar';

import { buildSlotAttrs, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { TreeViewItemContentBase } from './base';
import { useTreeViewOwnContext } from './context';
import type { TreeViewItemContentProps, TreeViewItemContentSlot } from './types';

export const TreeViewItemContent = <T extends ElementType = 'div'>(props: TreeViewItemContentProps<T>) => {
  const theme = useComponentTheme('TreeViewItemContent');
  useTreeViewOwnContext('TreeView.ItemContent');

  const { rootAttrs, rest } = composeRootAttrs<TreeViewItemContentProps, TreeViewItemContentSlot>(TreeViewItemContentBase, props as TreeViewItemContentProps<'div'>, theme);
  const { children, ref, ...sparProps } = rest;

  const layers = {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  };
  const slot = (name: TreeViewItemContentSlot) => buildSlotAttrs(TreeViewItemContentBase.getSlotProps(name), name, layers);

  // The indicator renders only for branches and the checkbox only in a
  // `checkable` tree — Spar decides both, and both are `aria-hidden` (the
  // item's `aria-expanded` / `aria-checked` carry the state). While a lazy
  // branch loads, the caret gives way to the spinner glyph.
  return (
    <SparTreeItemContent {...sparProps} ref={ref} {...rootAttrs}>
      {state => (
        <>
          <SparTreeItemIndicator {...slot('indicator')}>{state.isLoading ? <span {...slot('spinner')} /> : <CaretRightIconFilledRounded />}</SparTreeItemIndicator>
          <SparTreeItemCheckbox {...slot('checkbox')}>
            <span {...slot('checkboxIcon')}>{state.checkedState === 'indeterminate' ? <RemoveIconOutlinedRounded /> : <CheckIconOutlinedRounded />}</span>
          </SparTreeItemCheckbox>
          {typeof children === 'function' ? children(state) : children}
        </>
      )}
    </SparTreeItemContent>
  );
};

TreeViewItemContent.displayName = 'TreeView.ItemContent';
