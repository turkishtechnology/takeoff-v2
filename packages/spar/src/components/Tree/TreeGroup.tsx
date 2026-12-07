import type { ElementType } from 'react';
import { useTreeItemContext } from './hooks';
import type { TreeGroupProps } from './types';

/**
 * The nested `role="group"` list of a tree item's children. It stays mounted
 * while the item is collapsed (`hidden`), so the tree keeps every descendant
 * registered for checkbox cascading. Carries `data-state` (`open` | `closed`).
 */
export const TreeGroup = <T extends ElementType = 'ul'>({ as, children, ...props }: TreeGroupProps<T>) => {
  const Component = as || 'ul';
  const item = useTreeItemContext();

  return (
    <Component role="group" id={item.groupId} {...props} hidden={!item.isExpanded} data-state={item.isExpanded ? 'open' : 'closed'}>
      {children}
    </Component>
  );
};

TreeGroup.displayName = 'TreeGroup';
