import type { ElementType, MouseEvent } from 'react';
import { useTreeContext, useTreeItemContext } from './hooks';
import type { TreeItemCheckboxProps, TreeItemRenderProps } from './types';

/**
 * Decorative checkbox of a tree item (`aria-hidden`; the state is announced
 * through the item's `aria-checked`). Renders only in a `checkable` tree.
 * Pressing it toggles the item's checkbox without pressing the row. Carries
 * `data-checked`, `data-indeterminate` and `data-disabled`.
 */
export const TreeItemCheckbox = <T extends ElementType = 'span'>({ as, onClick, children, ...props }: TreeItemCheckboxProps<T>) => {
  const Component = as || 'span';
  const tree = useTreeContext();
  const item = useTreeItemContext();

  if (!tree.checkable) return null;

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    onClick?.(event as never);
    event.stopPropagation();
    if (event.defaultPrevented || item.disabled) return;
    tree.setFocusedValue(item.value);
    tree.toggleChecked(item.value);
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
    <Component
      {...props}
      aria-hidden="true"
      data-checked={item.checkedState === true ? '' : undefined}
      data-indeterminate={item.checkedState === 'indeterminate' ? '' : undefined}
      data-disabled={item.disabled ? '' : undefined}
      onClick={handleClick}
    >
      {typeof children === 'function' ? children(state) : children}
    </Component>
  );
};

TreeItemCheckbox.displayName = 'TreeItemCheckbox';
