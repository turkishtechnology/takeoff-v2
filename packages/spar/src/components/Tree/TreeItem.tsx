import { useCallback, useEffect, useId, useRef, type ElementType, type FocusEvent, type Ref } from 'react';
import { useMergedRef } from '@/hooks';
import { TreeItemContext, useOptionalTreeItemContext, useTreeContext } from './hooks';
import type { TreeItemContextValue, TreeItemProps } from './types';

/**
 * One node of the tree: the focusable `role="treeitem"` element. Holds the
 * item row (`TreeItemContent`) and, for a branch, its nested `TreeGroup`.
 *
 * Carries `aria-level`, `aria-expanded` (branches), `aria-selected` (unless
 * `selectionMode="none"`), `aria-checked` (with `checkable`), `aria-disabled`
 * and `aria-busy` (children loading), with matching `data-state`
 * (`open` | `closed`, branches), `data-selected`, `data-checked`,
 * `data-indeterminate`, `data-disabled` and `data-loading` hooks.
 */
export const TreeItem = <T extends ElementType = 'li'>({
  as,
  value,
  disabled: disabledProp = false,
  hasChildren,
  textValue,
  onFocus,
  ref,
  children,
  ...props
}: TreeItemProps<T>) => {
  const Component = as || 'li';
  const tree = useTreeContext();
  const parentItem = useOptionalTreeItemContext();
  const parent = parentItem?.value ?? null;
  const level = (parentItem?.level ?? 0) + 1;
  const disabled = disabledProp || tree.disabled || (parentItem?.disabled ?? false);
  const groupId = `${useId()}-group`;

  const nodeRef = useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(nodeRef, ref as Ref<HTMLElement>);
  const getNode = useCallback(() => nodeRef.current, []);

  const { registerItem, unregisterItem } = tree;
  useEffect(() => {
    registerItem(value, { parent, disabled, hasChildren, textValue, getNode });
  }, [registerItem, value, parent, disabled, hasChildren, textValue, getNode]);
  useEffect(() => () => unregisterItem(value), [unregisterItem, value]);

  const isBranch = tree.isBranch(value);
  const isExpanded = isBranch && tree.isExpanded(value);
  const isSelected = tree.isSelected(value);
  const isLoading = tree.isLoading(value);
  const checkedState = tree.getCheckedState(value);

  const itemContext: TreeItemContextValue = { value, level, disabled, isBranch, isExpanded, isSelected, isLoading, checkedState, groupId };

  const handleFocus = (event: FocusEvent<HTMLElement>) => {
    onFocus?.(event as never);
    // Focus landing on the item itself (not a control inside its row) moves the tab stop.
    if (event.target === event.currentTarget && !disabled) tree.setFocusedValue(value);
  };

  return (
    <TreeItemContext.Provider value={itemContext}>
      <Component
        role="treeitem"
        aria-level={level}
        aria-expanded={isBranch ? isExpanded : undefined}
        aria-selected={tree.selectionMode === 'none' ? undefined : isSelected}
        aria-checked={tree.checkable ? (checkedState === 'indeterminate' ? 'mixed' : checkedState) : undefined}
        aria-disabled={disabled ? true : undefined}
        aria-busy={isLoading ? true : undefined}
        tabIndex={tree.tabStop === value ? 0 : -1}
        {...props}
        ref={mergedRef}
        data-state={isBranch ? (isExpanded ? 'open' : 'closed') : undefined}
        data-selected={isSelected ? '' : undefined}
        data-checked={tree.checkable && checkedState === true ? '' : undefined}
        data-indeterminate={tree.checkable && checkedState === 'indeterminate' ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
        data-loading={isLoading ? '' : undefined}
        onFocus={handleFocus}
      >
        {children}
      </Component>
    </TreeItemContext.Provider>
  );
};

TreeItem.displayName = 'TreeItem';
