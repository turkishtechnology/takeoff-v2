import type { ElementType, ReactNode } from 'react';
import type {
  PolymorphicProps,
  TreeGroupProps as SparTreeGroupProps,
  TreeItemProps as SparTreeItemProps,
  TreeItemRenderProps,
  TreeProps as SparTreeProps,
} from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';

export type { TreeItemRenderProps as TreeViewItemRenderProps };
export type { TreeCheckStrategy as TreeViewCheckStrategy, TreeSelectionMode as TreeViewSelectionMode, TreeToggleTrigger as TreeViewToggleTrigger } from '@turkish-technology/spar';

/**
 * Density scale of the rows: `small` (24px rows, 11px text, 16px icons),
 * `base` (32px, 14px, 20px) and `large` (44px, 16px, 20px).
 */
export type TreeViewSize = 'small' | 'base' | 'large';

/**
 * Container treatment. `basic` has none; `divided` adds a light border and
 * padding; `light` adds the same border on a light background.
 */
export type TreeViewType = 'basic' | 'divided' | 'light';

export type TreeViewSlot = 'root';
export type TreeViewItemSlot = 'root';
export type TreeViewItemContentSlot = 'root' | 'indicator' | 'spinner' | 'checkbox' | 'checkboxIcon';
export type TreeViewItemIconSlot = 'root';
export type TreeViewItemLabelSlot = 'root';
export type TreeViewGroupSlot = 'root';

export interface TreeViewOwnProps {
  /**
   * Row density. Emitted as `data-size`.
   * @defaultValue 'base'
   */
  size?: TreeViewSize;
  /**
   * Container treatment. Emitted as `data-type`.
   * @defaultValue 'basic'
   */
  type?: TreeViewType;
  /**
   * Marks selected items with the brand pointer bar at their start edge.
   * Emitted as `data-pointer`.
   * @defaultValue true
   */
  showPointer?: boolean;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<TreeViewSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<TreeViewSlot>;
}

export type TreeViewProps<T extends ElementType = 'ul'> = PolymorphicProps<
  'ul',
  T,
  TreeViewOwnProps &
    // Spar Tree state surface: expansion, selection, checkboxes (with their
    // cascade strategy), the press target for expansion, the global disable
    // and the lazy-loading hook. Nothing visual lives on Spar's root, so the
    // pick is the whole behavior surface; the `<ul>`'s own props pass through.
    Pick<
      SparTreeProps,
      | 'expanded'
      | 'defaultExpanded'
      | 'onExpandedChange'
      | 'selectionMode'
      | 'value'
      | 'defaultValue'
      | 'onValueChange'
      | 'checkable'
      | 'checked'
      | 'defaultChecked'
      | 'onCheckedChange'
      | 'checkStrategy'
      | 'toggleTrigger'
      | 'disabled'
      | 'onLoadChildren'
    >
>;

export interface TreeViewItemOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<TreeViewItemSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<TreeViewItemSlot>;
}

export type TreeViewItemProps<T extends ElementType = 'li'> = PolymorphicProps<
  'li',
  T,
  TreeViewItemOwnProps &
    // Spar TreeItem identity and state: its value, disabled flag, the lazy
    // `hasChildren` declaration and the type-ahead text. Its ARIA and data
    // hooks are Spar-owned and not re-declared.
    Pick<SparTreeItemProps, 'value' | 'disabled' | 'hasChildren' | 'textValue'>
>;

export interface TreeViewItemContentOwnProps {
  /**
   * Row content — typically `TreeView.ItemIcon`, `TreeView.ItemLabel` and an
   * optional `Badge` — or a function of the item state. The expand indicator
   * (branches) and the checkbox (`checkable` trees) are rendered before it.
   */
  children?: ReactNode | ((state: TreeItemRenderProps) => ReactNode);
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<TreeViewItemContentSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<TreeViewItemContentSlot>;
}

// Spar TreeItemContent has no props of its own beyond `children`, redeclared
// above with Spar's render-prop union; nothing is picked. The `<div>`'s own
// props (incl. `onClick`, cancellable with `preventDefault()`) pass through.
export type TreeViewItemContentProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, TreeViewItemContentOwnProps>;

export interface TreeViewItemIconOwnProps {
  /** The icon, e.g. a folder or file glyph. Decorative (`aria-hidden`). */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<TreeViewItemIconSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<TreeViewItemIconSlot>;
}

export type TreeViewItemIconProps<T extends ElementType = 'span'> = PolymorphicProps<'span', T, TreeViewItemIconOwnProps>;

export interface TreeViewItemLabelOwnProps {
  /** The item text. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<TreeViewItemLabelSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<TreeViewItemLabelSlot>;
}

export type TreeViewItemLabelProps<T extends ElementType = 'span'> = PolymorphicProps<'span', T, TreeViewItemLabelOwnProps>;

export interface TreeViewGroupOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<TreeViewGroupSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<TreeViewGroupSlot>;
}

export type TreeViewGroupProps<T extends ElementType = 'ul'> = PolymorphicProps<
  'ul',
  T,
  TreeViewGroupOwnProps &
    // Spar TreeGroup takes no props of its own (it reads the item's expanded
    // state); `children` keeps the `<ul>` contract explicit.
    Pick<SparTreeGroupProps, 'children'>
>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    TreeView: import('../../core').ComponentThemeConfig<TreeViewProps>;
    TreeViewItem: import('../../core').ComponentThemeConfig<TreeViewItemProps>;
    TreeViewItemContent: import('../../core').ComponentThemeConfig<TreeViewItemContentProps, TreeViewItemContentSlot>;
    TreeViewItemIcon: import('../../core').ComponentThemeConfig<TreeViewItemIconProps>;
    TreeViewItemLabel: import('../../core').ComponentThemeConfig<TreeViewItemLabelProps>;
    TreeViewGroup: import('../../core').ComponentThemeConfig<TreeViewGroupProps>;
  }
}
