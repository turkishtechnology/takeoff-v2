import type { ElementType, MouseEvent } from 'react';
import { useTreeContext, useTreeItemContext } from './hooks';
import type { TreeItemIndicatorProps, TreeItemRenderProps } from './types';

/**
 * Decorative expand/collapse indicator of a branch (`aria-hidden`). Renders
 * nothing for a leaf. Pressing it toggles the branch without pressing the
 * row, so it is the toggle target with `toggleTrigger="icon"`. Carries
 * `data-state` (`open` | `closed`).
 */
export const TreeItemIndicator = <T extends ElementType = 'span'>({ as, onClick, children, ...props }: TreeItemIndicatorProps<T>) => {
  const Component = as || 'span';
  const tree = useTreeContext();
  const item = useTreeItemContext();

  if (!item.isBranch) return null;

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    onClick?.(event as never);
    // The row's own press would select the item and toggle it a second time.
    event.stopPropagation();
    if (event.defaultPrevented || item.disabled) return;
    tree.setFocusedValue(item.value);
    tree.toggleExpanded(item.value);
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
    <Component {...props} aria-hidden="true" data-state={item.isExpanded ? 'open' : 'closed'} onClick={handleClick}>
      {typeof children === 'function' ? children(state) : children}
    </Component>
  );
};

TreeItemIndicator.displayName = 'TreeItemIndicator';
