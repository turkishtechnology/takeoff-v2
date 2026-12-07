import { TreeView as TreeViewRoot } from './TreeView';
import { TreeViewGroup } from './TreeViewGroup';
import { TreeViewItem } from './TreeViewItem';
import { TreeViewItemContent } from './TreeViewItemContent';
import { TreeViewItemIcon } from './TreeViewItemIcon';
import { TreeViewItemLabel } from './TreeViewItemLabel';

const TreeView = Object.assign(TreeViewRoot, {
  Item: TreeViewItem,
  ItemContent: TreeViewItemContent,
  ItemIcon: TreeViewItemIcon,
  ItemLabel: TreeViewItemLabel,
  Group: TreeViewGroup,
});

export { TreeView };

export type {
  TreeViewCheckStrategy,
  TreeViewGroupProps,
  TreeViewItemContentProps,
  TreeViewItemIconProps,
  TreeViewItemLabelProps,
  TreeViewItemProps,
  TreeViewItemRenderProps,
  TreeViewProps,
  TreeViewSelectionMode,
  TreeViewSize,
  TreeViewToggleTrigger,
  TreeViewType,
} from './types';
