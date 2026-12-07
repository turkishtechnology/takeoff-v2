import type { ElementType, ReactNode } from 'react';
import type { CheckedState, PolymorphicProps } from '../../types';

/**
 * How pressing an item changes the selection.
 * - `single`: one selected item at a time
 * - `multiple`: each press toggles the item in or out of the selection
 * - `none`: items are not selectable (no `aria-selected`)
 */
export type TreeSelectionMode = 'single' | 'multiple' | 'none';

/**
 * How checkbox state propagates and which values `onCheckedChange` reports.
 * - `all`: checking a branch checks its descendants, a branch is checked when
 *   all its children are; every fully checked item (branch and leaf) is reported
 * - `leaf`: same propagation, but only checked leaves are reported
 * - `independent`: no propagation; every item is checked on its own
 */
export type TreeCheckStrategy = 'all' | 'leaf' | 'independent';

/**
 * What expands a branch on press: the whole item row (`item`) or only its
 * expand indicator (`icon`). Keyboard expansion is unaffected.
 */
export type TreeToggleTrigger = 'item' | 'icon';

/**
 * Data an item registers with the tree
 * @internal
 */
export interface TreeItemRecord {
  /** Value of the parent item, `null` for a root-level item */
  parent: string | null;
  /** Whether the item (or an ancestor) is disabled */
  disabled: boolean;
  /** `hasChildren` as passed to the item, for unloaded (lazy) branches */
  hasChildren: boolean | undefined;
  /** Text used by type-ahead */
  textValue: string | undefined;
  /** The rendered `role="treeitem"` element */
  getNode: () => HTMLElement | null;
}

/**
 * Context value shared by the Tree parts
 * @internal
 */
export interface TreeContextValue {
  selectionMode: TreeSelectionMode;
  checkable: boolean;
  toggleTrigger: TreeToggleTrigger;
  disabled: boolean;
  /** Value of the item holding the roving tab stop */
  tabStop: string | null;
  setFocusedValue: (value: string) => void;
  isExpanded: (value: string) => boolean;
  isBranch: (value: string) => boolean;
  isSelected: (value: string) => boolean;
  isLoading: (value: string) => boolean;
  getCheckedState: (value: string) => CheckedState;
  toggleExpanded: (value: string) => void;
  select: (value: string) => void;
  toggleChecked: (value: string) => void;
  /** Presses an item: selects it, and per the tree settings toggles its checkbox or expansion */
  activate: (value: string) => void;
  registerItem: (value: string, record: TreeItemRecord) => void;
  unregisterItem: (value: string) => void;
}

/**
 * Context value shared by the parts of one Tree item
 * @internal
 */
export interface TreeItemContextValue {
  value: string;
  /** 1-based depth */
  level: number;
  disabled: boolean;
  isBranch: boolean;
  isExpanded: boolean;
  isSelected: boolean;
  isLoading: boolean;
  checkedState: CheckedState;
  /** Id of the item's `TreeGroup` */
  groupId: string;
}

/**
 * State handed to render-prop children of the item parts
 */
export interface TreeItemRenderProps {
  /** Whether the item has (or declares) children */
  isBranch: boolean;
  /** Whether the branch is expanded */
  isExpanded: boolean;
  /** Whether the item is selected */
  isSelected: boolean;
  /** Whether the item's children are loading (`onLoadChildren` pending) */
  isLoading: boolean;
  /** Checkbox state of the item */
  checkedState: CheckedState;
  /** Whether the item is disabled */
  disabled: boolean;
  /** 1-based depth of the item */
  level: number;
}

/**
 * Own props for Tree
 */
export interface TreeOwnProps {
  /** Controlled list of expanded item values. */
  expanded?: string[];
  /**
   * Expanded item values for uncontrolled usage.
   * @defaultValue []
   */
  defaultExpanded?: string[];
  /**
   * Called when a branch expands or collapses.
   * @param expanded - The new list of expanded item values
   */
  onExpandedChange?: (expanded: string[]) => void;
  /**
   * How pressing an item changes the selection.
   * @defaultValue 'single'
   */
  selectionMode?: TreeSelectionMode;
  /** Controlled list of selected item values. */
  value?: string[];
  /**
   * Selected item values for uncontrolled usage.
   * @defaultValue []
   */
  defaultValue?: string[];
  /**
   * Called when the selection changes.
   * @param value - The new list of selected item values
   */
  onValueChange?: (value: string[]) => void;
  /**
   * Gives every item a checkbox state (`aria-checked`). Space toggles it, and
   * with `selectionMode="none"` so does pressing the item.
   * @defaultValue false
   */
  checkable?: boolean;
  /** Controlled list of checked item values (with `checkable`). */
  checked?: string[];
  /**
   * Checked item values for uncontrolled usage. With a cascading
   * `checkStrategy`, a listed branch checks all its descendants.
   * @defaultValue []
   */
  defaultChecked?: string[];
  /**
   * Called when the checked items change.
   * @param checked - The new list of checked item values, per `checkStrategy`
   */
  onCheckedChange?: (checked: string[]) => void;
  /**
   * How checkbox state propagates and which values are reported.
   * @defaultValue 'all'
   */
  checkStrategy?: TreeCheckStrategy;
  /**
   * What expands a branch on press.
   * @defaultValue 'item'
   */
  toggleTrigger?: TreeToggleTrigger;
  /**
   * Disables every item.
   * @defaultValue false
   */
  disabled?: boolean;
  /**
   * Called when a branch declared with `hasChildren` but rendering no items is
   * expanded, so its children can be fetched. While a returned promise is
   * pending the item is busy (`aria-busy`, `data-loading`); if it rejects the
   * branch collapses again so the next expansion retries.
   * @param value - Value of the branch to load
   */
  onLoadChildren?: (value: string) => void | Promise<unknown>;
}

/**
 * Props for Tree
 * @remarks Hierarchical list (`role="tree"`) that owns expansion, selection, checkbox state and keyboard navigation
 */
export type TreeProps<T extends ElementType = 'ul'> = PolymorphicProps<'ul', T, TreeOwnProps>;

/**
 * Own props for TreeItem
 */
export interface TreeItemOwnProps {
  /** Unique value identifying the item in the tree. */
  value: string;
  /**
   * Disables the item and its descendants.
   * @defaultValue false
   */
  disabled?: boolean;
  /**
   * Declares the item a branch before its children are rendered (lazy
   * loading). `false` makes it a leaf even if it renders a group.
   */
  hasChildren?: boolean;
  /** Text used by type-ahead. Defaults to the item's text content. */
  textValue?: string;
}

/**
 * Props for TreeItem
 * @remarks Focusable `role="treeitem"` element holding the item row and its nested group
 */
export type TreeItemProps<T extends ElementType = 'li'> = PolymorphicProps<'li', T, TreeItemOwnProps>;

/**
 * Own props for TreeItemContent
 */
export interface TreeItemContentOwnProps {
  /** Row content, or a function of the item state */
  children?: ReactNode | ((state: TreeItemRenderProps) => ReactNode);
}

/**
 * Props for TreeItemContent
 * @remarks The visible row of an item; pressing it selects (and, with `toggleTrigger="item"`, toggles) the item
 */
export type TreeItemContentProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, TreeItemContentOwnProps>;

/**
 * Own props for TreeItemIndicator
 */
export interface TreeItemIndicatorOwnProps {
  /** Indicator content, or a function of the item state */
  children?: ReactNode | ((state: TreeItemRenderProps) => ReactNode);
}

/**
 * Props for TreeItemIndicator
 * @remarks Decorative expand/collapse indicator; renders only for branches and toggles on press
 */
export type TreeItemIndicatorProps<T extends ElementType = 'span'> = PolymorphicProps<'span', T, TreeItemIndicatorOwnProps>;

/**
 * Own props for TreeItemCheckbox
 */
export interface TreeItemCheckboxOwnProps {
  /** Checkbox content, or a function of the item state */
  children?: ReactNode | ((state: TreeItemRenderProps) => ReactNode);
}

/**
 * Props for TreeItemCheckbox
 * @remarks Decorative checkbox mirroring the item's `aria-checked`; toggles on press
 */
export type TreeItemCheckboxProps<T extends ElementType = 'span'> = PolymorphicProps<'span', T, TreeItemCheckboxOwnProps>;

/**
 * Props for TreeGroup
 * @remarks Nested `role="group"` list of an item's children; hidden while the item is collapsed
 */
export type TreeGroupProps<T extends ElementType = 'ul'> = PolymorphicProps<'ul', T>;
