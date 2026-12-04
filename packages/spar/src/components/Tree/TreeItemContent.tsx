import type { ElementType, MouseEvent } from 'react';
import { useTreeContext, useTreeItemContext } from './hooks';
import type { TreeItemContentProps, TreeItemRenderProps } from './types';

/**
 * The visible row of a tree item. Pressing it presses the item: it selects
 * the item, toggles a branch with `toggleTrigger="item"`, and toggles the
 * checkbox when the tree is `checkable` with `selectionMode="none"`. A
 * consumer `onClick` runs first; `preventDefault()` there skips all of it.
 *
 * The row is not focusable — focus stays on the `treeitem` — so it carries no
 * role. Children may be a function of the item state.
 */
export const TreeItemContent = <T extends ElementType = 'div'>({ as, onClick, children, ...props }: TreeItemContentProps<T>) => {
  const Component = as || 'div';
  const tree = useTreeContext();
  const item = useTreeItemContext();

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    onClick?.(event as never);
    if (event.defaultPrevented || item.disabled) return;
    tree.activate(item.value);
  };

  const state: TreeItemRenderProps = {
    isBranch: item.isBranch,
    isExpanded: item.isExpanded,
    isSelected: item.isSelected,
    isLoading: item.isLoading,
    checkedState: item.checkedState,
    disabled: item.disabled,
    level: item.level,
  };

  return (
    <Component {...props} data-disabled={item.disabled ? '' : undefined} onClick={handleClick}>
      {typeof children === 'function' ? children(state) : children}
    </Component>
  );
};

TreeItemContent.displayName = 'TreeItemContent';
