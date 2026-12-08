import { useCallback, useMemo, useRef, useState, type ElementType, type KeyboardEvent } from 'react';
import { toLtrArrowKey } from '@/utils';
import { useControlledState, useTypeahead } from '@/hooks';
import { TreeContext } from './hooks';
import type { TreeContextValue, TreeItemRecord, TreeProps } from './types';
import { buildChildrenMap, getAncestors, resolveCheckedStates, toggleCheckedValue } from './utils';

const EMPTY: string[] = [];

const isPromiseLike = (value: unknown): value is PromiseLike<unknown> => typeof value === 'object' && value !== null && typeof (value as PromiseLike<unknown>).then === 'function';

/** Text of an item's own row, without its nested group. */
const getItemText = (node: HTMLElement): string =>
  Array.from(node.children)
    .filter(child => child.getAttribute('role') !== 'group')
    .map(child => child.textContent ?? '')
    .join(' ');

const byDocumentOrder = (a: HTMLElement, b: HTMLElement) => {
  if (a === b) return 0;
  return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
};

/**
 * Hierarchical list following the WAI-ARIA tree view pattern. Owns which
 * branches are expanded, which items are selected and which are checked, and
 * the keyboard model:
 *
 * - ArrowDown / ArrowUp move between visible items, Home / End to the first / last
 * - ArrowRight expands a branch, or moves into an expanded one
 * - ArrowLeft collapses a branch, or moves to the parent
 * - Enter presses the item (as a click on its row), Space toggles its checkbox
 *   (with `checkable`) or its selection
 * - `*` expands every sibling branch; typing a character moves by type-ahead
 * - With `selectionMode="multiple"`, Shift+ArrowDown / ArrowUp extend the
 *   selection and Ctrl/Cmd+A selects every visible item
 *
 * Items are registered as they mount, so collapsed groups stay mounted
 * (hidden) to keep checkbox cascading aware of every descendant.
 */
export const Tree = <T extends ElementType = 'ul'>({
  as,
  expanded: controlledExpanded,
  defaultExpanded,
  onExpandedChange,
  selectionMode = 'single',
  value: controlledValue,
  defaultValue,
  onValueChange,
  checkable = false,
  checked: controlledChecked,
  defaultChecked,
  onCheckedChange,
  checkStrategy = 'all',
  toggleTrigger = 'item',
  disabled = false,
  onLoadChildren,
  onKeyDown,
  children,
  ...props
}: TreeProps<T>) => {
  const Component = as || 'ul';

  const [expanded = EMPTY, setExpanded] = useControlledState(controlledExpanded, defaultExpanded ?? EMPTY, onExpandedChange);
  const [selected = EMPTY, setSelected] = useControlledState(controlledValue, defaultValue ?? EMPTY, onValueChange);
  const [checked = EMPTY, setChecked] = useControlledState(controlledChecked, defaultChecked ?? EMPTY, onCheckedChange);

  const [records, setRecords] = useState<Map<string, TreeItemRecord>>(() => new Map());
  const [loading, setLoading] = useState<ReadonlySet<string>>(() => new Set());
  const [focusedValue, setFocusedValue] = useState<string | null>(null);
  const inFlight = useRef(new Set<string>());

  const registerItem = useCallback((value: string, record: TreeItemRecord) => {
    setRecords(prev => new Map(prev).set(value, record));
  }, []);

  const unregisterItem = useCallback((value: string) => {
    setRecords(prev => {
      if (!prev.has(value)) return prev;
      const next = new Map(prev);
      next.delete(value);
      return next;
    });
  }, []);

  const expandedSet = useMemo(() => new Set(expanded), [expanded]);
  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const childrenMap = useMemo(() => buildChildrenMap(records), [records]);
  const checkedStates = useMemo(() => resolveCheckedStates(records, new Set(checked), checkStrategy), [records, checked, checkStrategy]);

  const isBranch = useCallback(
    (value: string) => {
      const hasChildren = records.get(value)?.hasChildren;
      if (hasChildren !== undefined) return hasChildren;
      return (childrenMap.get(value)?.length ?? 0) > 0;
    },
    [records, childrenMap],
  );

  // Visible = every ancestor expanded. Computed from the registry, ordered by
  // the rendered DOM so keyboard navigation follows what the user sees.
  const visibleItems = (() => {
    const entries: { value: string; node: HTMLElement; disabled: boolean; textValue: string }[] = [];
    records.forEach((record, value) => {
      const node = record.getNode();
      if (!node) return;
      if (!getAncestors(records, value).every(ancestor => expandedSet.has(ancestor))) return;
      entries.push({ value, node, disabled: record.disabled, textValue: record.textValue ?? getItemText(node) });
    });
    return entries.sort((a, b) => byDocumentOrder(a.node, b.node));
  })();
  const navigable = visibleItems.filter(item => !item.disabled);

  const tabStop =
    (focusedValue !== null && navigable.some(item => item.value === focusedValue) ? focusedValue : null) ??
    navigable.find(item => selectedSet.has(item.value))?.value ??
    navigable[0]?.value ??
    null;

  const focusItem = (value: string | undefined) => {
    if (value === undefined) return;
    setFocusedValue(value);
    records.get(value)?.getNode()?.focus();
  };

  const setItemExpanded = (value: string, open: boolean) => {
    if (open === expandedSet.has(value)) return;
    setExpanded(open ? [...expanded, value] : expanded.filter(entry => entry !== value));

    const hasRenderedChildren = (childrenMap.get(value)?.length ?? 0) > 0;
    if (!open || !onLoadChildren || hasRenderedChildren || records.get(value)?.hasChildren !== true || inFlight.current.has(value)) return;

    const result = onLoadChildren(value);
    if (!isPromiseLike(result)) return;
    inFlight.current.add(value);
    setLoading(prev => new Set(prev).add(value));
    const settle = () => {
      inFlight.current.delete(value);
      setLoading(prev => {
        const next = new Set(prev);
        next.delete(value);
        return next;
      });
    };
    result.then(settle, () => {
      settle();
      // Collapse so expanding again retries the load.
      setExpanded(expandedRef.current.filter(entry => entry !== value));
    });
  };

  // The latest expanded list, for the asynchronous rejection path above.
  const expandedRef = useRef(expanded);
  expandedRef.current = expanded;

  const toggleExpanded = (value: string) => {
    if (!isBranch(value) || records.get(value)?.disabled) return;
    setItemExpanded(value, !expandedSet.has(value));
  };

  const select = (value: string) => {
    if (selectionMode === 'none' || records.get(value)?.disabled) return;
    if (selectionMode === 'single') {
      if (selected.length !== 1 || selected[0] !== value) setSelected([value]);
      return;
    }
    setSelected(selectedSet.has(value) ? selected.filter(entry => entry !== value) : [...selected, value]);
  };

  const toggleChecked = (value: string) => {
    if (!checkable || records.get(value)?.disabled) return;
    setChecked(toggleCheckedValue(records, checked, value, checkStrategy));
  };

  const activate = (value: string) => {
    if (records.get(value)?.disabled) return;
    setFocusedValue(value);
    select(value);
    if (checkable && selectionMode === 'none') toggleChecked(value);
    if (toggleTrigger === 'item') toggleExpanded(value);
  };

  const { performTypeahead } = useTypeahead({
    items: navigable.map(item => ({ id: item.value, textValue: item.textValue })),
    highlightedId: tabStop,
    onHighlight: focusItem,
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event as never);
    if (event.defaultPrevented) return;

    const itemNode = (event.target as HTMLElement).closest?.('[role="treeitem"]');
    let current: string | undefined;
    records.forEach((record, value) => {
      if (record.getNode() === itemNode) current = value;
    });
    if (current === undefined || records.get(current)?.disabled) return;

    const index = navigable.findIndex(item => item.value === current);
    const parent = records.get(current)?.parent ?? null;
    const extend = selectionMode === 'multiple' && event.shiftKey;
    let handled = true;

    // ArrowRight means "toward the inline end": it expands in LTR, and in RTL
    // (where children are indented to the left) ArrowLeft does.
    switch (toLtrArrowKey(event.key, event.currentTarget)) {
      case 'ArrowDown':
      case 'ArrowUp': {
        const target = navigable[index + (event.key === 'ArrowDown' ? 1 : -1)]?.value;
        if (target !== undefined && extend && !selectedSet.has(target)) setSelected([...selected, target]);
        focusItem(target);
        break;
      }
      case 'Home':
        focusItem(navigable[0]?.value);
        break;
      case 'End':
        focusItem(navigable[navigable.length - 1]?.value);
        break;
      case 'ArrowRight':
        if (!isBranch(current)) break;
        if (!expandedSet.has(current)) setItemExpanded(current, true);
        else focusItem(navigable.find(item => records.get(item.value)?.parent === current)?.value);
        break;
      case 'ArrowLeft':
        if (isBranch(current) && expandedSet.has(current)) setItemExpanded(current, false);
        else if (parent !== null && navigable.some(item => item.value === parent)) focusItem(parent);
        break;
      case 'Enter':
        activate(current);
        break;
      case ' ':
        if (checkable) toggleChecked(current);
        else select(current);
        break;
      case '*': {
        const siblings = (childrenMap.get(parent) ?? []).filter(sibling => isBranch(sibling) && !records.get(sibling)?.disabled && !expandedSet.has(sibling));
        if (siblings.length > 0) setExpanded([...expanded, ...siblings]);
        break;
      }
      default:
        if (selectionMode === 'multiple' && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
          setSelected(navigable.map(item => item.value));
        } else {
          handled = performTypeahead(event);
        }
    }

    if (handled) event.preventDefault();
  };

  const contextValue: TreeContextValue = {
    selectionMode,
    checkable,
    toggleTrigger,
    disabled,
    tabStop,
    setFocusedValue,
    isExpanded: value => expandedSet.has(value),
    isBranch,
    isSelected: value => selectedSet.has(value),
    isLoading: value => loading.has(value),
    getCheckedState: value => checkedStates.get(value) ?? false,
    toggleExpanded,
    select,
    toggleChecked,
    activate,
    registerItem,
    unregisterItem,
  };

  return (
    <TreeContext.Provider value={contextValue}>
      <Component
        role="tree"
        aria-multiselectable={selectionMode === 'multiple' ? true : undefined}
        aria-disabled={disabled ? true : undefined}
        {...props}
        data-disabled={disabled ? '' : undefined}
        onKeyDown={handleKeyDown}
      >
        {children}
      </Component>
    </TreeContext.Provider>
  );
};

Tree.displayName = 'Tree';
