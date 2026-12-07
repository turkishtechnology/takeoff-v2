import { Tree as TreeRoot } from './Tree';
import { TreeItem } from './TreeItem';
import { TreeItemContent } from './TreeItemContent';
import { TreeItemIndicator } from './TreeItemIndicator';
import { TreeItemCheckbox } from './TreeItemCheckbox';
import { TreeGroup } from './TreeGroup';
export { useTreeContext, useTreeItemContext } from './hooks';

const Tree = TreeRoot as typeof TreeRoot & {
  Root: typeof TreeRoot;
  Item: typeof TreeItem;
  ItemContent: typeof TreeItemContent;
  ItemIndicator: typeof TreeItemIndicator;
  ItemCheckbox: typeof TreeItemCheckbox;
  Group: typeof TreeGroup;
};

Tree.Root = TreeRoot;
Tree.Item = TreeItem;
Tree.ItemContent = TreeItemContent;
Tree.ItemIndicator = TreeItemIndicator;
Tree.ItemCheckbox = TreeItemCheckbox;
Tree.Group = TreeGroup;

export { Tree, TreeRoot, TreeItem, TreeItemContent, TreeItemIndicator, TreeItemCheckbox, TreeGroup };

export type {
  TreeProps,
  TreeOwnProps,
  TreeItemProps,
  TreeItemOwnProps,
  TreeItemContentProps,
  TreeItemContentOwnProps,
  TreeItemIndicatorProps,
  TreeItemIndicatorOwnProps,
  TreeItemCheckboxProps,
  TreeItemCheckboxOwnProps,
  TreeGroupProps,
  TreeItemRenderProps,
  TreeSelectionMode,
  TreeCheckStrategy,
  TreeToggleTrigger,
  TreeContextValue,
  TreeItemContextValue,
} from './types';
