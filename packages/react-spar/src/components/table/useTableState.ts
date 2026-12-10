import { useMemo, useState } from 'react';
import {
  functionalUpdate,
  type ColumnFiltersState,
  type ColumnSizingState,
  type ExpandedState,
  type OnChangeFn,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from '@tanstack/react-table';

import { useControllableState } from '../../hooks';

import type { TableResizeDraft } from './context';
import { DEFAULT_PAGE_SIZE } from './defaults';
import type { TableProps } from './types';

// Stable empty defaults so uncontrolled state values keep a constant identity
// across renders (the `onDataRequest` effect keys on reference equality).
const EMPTY_SORTING: SortingState = [];
const EMPTY_FILTERS: ColumnFiltersState = [];
const EMPTY_SELECTION: RowSelectionState = {};
const EMPTY_EXPANDED: ExpandedState = {};
const EMPTY_SIZING: ColumnSizingState = {};

type TableConfigs<TData> = Pick<TableProps<TData>, 'selection' | 'sorting' | 'filtering' | 'expansion' | 'pagination' | 'columnResizing'>;

interface UseTableStateOptions<TData> {
  manual: boolean;
  sortingConfig: TableConfigs<TData>['sorting'];
  filtering: TableConfigs<TData>['filtering'];
  selection: TableConfigs<TData>['selection'];
  expansion: TableConfigs<TData>['expansion'];
  paginationConfig: Exclude<TableConfigs<TData>['pagination'], boolean | undefined> | undefined;
  resizingConfig: Exclude<TableConfigs<TData>['columnResizing'], boolean | undefined> | undefined;
  resizingEnabled: boolean;
}

/**
 * The table's controlled/uncontrolled state slices (sorting, filters, selection,
 * expansion, pagination, column sizing), the resize draft, the widths held for
 * columns that stopped being the absorber, and the TanStack change handlers
 * that write them back.
 */
export const useTableState = <TData>({
  manual,
  sortingConfig,
  filtering,
  selection,
  expansion,
  paginationConfig,
  resizingConfig,
  resizingEnabled,
}: UseTableStateOptions<TData>) => {
  // ── Controlled/uncontrolled state slices ─────────────────────────────────
  const [sortingState, setSorting] = useControllableState<SortingState>(sortingConfig?.value, sortingConfig?.defaultValue ?? EMPTY_SORTING, sortingConfig?.onChange);
  const [filtersState, setFilters] = useControllableState<ColumnFiltersState>(filtering?.value, filtering?.defaultValue ?? EMPTY_FILTERS, filtering?.onChange);
  const [selectionState, setSelection] = useControllableState<RowSelectionState>(selection?.value, selection?.defaultValue ?? EMPTY_SELECTION, selection?.onChange);
  const [expandedState, setExpanded] = useControllableState<ExpandedState>(expansion?.value, expansion?.defaultValue ?? EMPTY_EXPANDED, expansion?.onChange);
  const [sizingState, setSizing] = useControllableState<ColumnSizingState>(resizingConfig?.value, resizingConfig?.defaultValue ?? EMPTY_SIZING, resizingConfig?.onChange);
  // A pointer drag renders its live width from this draft and commits once on
  // release, so `onChange` fires per resize rather than per pointer move — and a
  // controlled consumer still sees the column follow the pointer.
  const [resizeDraft, setResizeDraft] = useState<TableResizeDraft | null>(null);
  // Widths held for columns that stopped being the absorber (a column was
  // added after it, or shown again) without a stored width of their own: they
  // keep the width they had instead of jumping to their `getSize()` default.
  // Every commit carries them, so a held id lets go once it is stored; an
  // empty stored sizing (back to the natural layout) lets them all go.
  const [heldSizing, setHeldSizing] = useState<ColumnSizingState>(EMPTY_SIZING);

  // Read the `{ pageIndex, pageSize }` slice off the config with defaults. Same
  // shape for the initial (mount-snapshot) and controlled (per-render) values
  // below; only their memo dependencies differ.
  const readPaginationSlice = (): PaginationState => ({ pageIndex: paginationConfig?.pageIndex ?? 0, pageSize: paginationConfig?.pageSize ?? DEFAULT_PAGE_SIZE });

  // Initial value only (empty deps): subsequent page changes flow through state.
  const initialPagination = useMemo<PaginationState>(readPaginationSlice, []);
  // In server (`manual`) mode the consumer owns pagination, so the slice is
  // controlled and read from props every render (defaulting `pageIndex` to 0
  // until supplied). This avoids the first-render controlled/uncontrolled latch
  // that would otherwise drop a `pageIndex` initialized asynchronously after the
  // first fetch resolves. Client mode stays uncontrolled.
  const paginationControlled = manual && !!paginationConfig;
  const controlledPagination = useMemo<PaginationState | undefined>(
    () => (paginationControlled ? readPaginationSlice() : undefined),
    [paginationControlled, paginationConfig?.pageIndex, paginationConfig?.pageSize],
  );
  const [paginationStateRaw, setPagination] = useControllableState<PaginationState>(controlledPagination, initialPagination, paginationConfig?.onChange);

  const sorting = sortingState ?? EMPTY_SORTING;
  const columnFilters = filtersState ?? EMPTY_FILTERS;
  const rowSelection = selectionState ?? EMPTY_SELECTION;
  const expanded = expandedState ?? EMPTY_EXPANDED;
  const paginationValue = paginationStateRaw ?? initialPagination;
  const committedSizing = (resizingEnabled ? sizingState : undefined) ?? EMPTY_SIZING;
  const heldWidths = useMemo<ColumnSizingState>(() => {
    const ids = Object.keys(heldSizing).filter(id => committedSizing[id] == null);
    if (ids.length === 0 || Object.keys(committedSizing).length === 0) return EMPTY_SIZING;
    return Object.fromEntries(ids.map(id => [id, heldSizing[id] as number]));
  }, [heldSizing, committedSizing]);
  const columnSizing = useMemo<ColumnSizingState>(
    () =>
      resizeDraft
        ? { ...resizeDraft.base, ...resizeDraft.donors, [resizeDraft.columnId]: resizeDraft.width }
        : heldWidths === EMPTY_SIZING
          ? committedSizing
          : { ...heldWidths, ...committedSizing },
    [resizeDraft, committedSizing, heldWidths],
  );

  // Narrowing a sort/filter can shrink the result below the current page. In
  // client mode TanStack's `autoResetPageIndex` snaps back to page 0 for us; in
  // server (`manual`) mode that reset is off (we don't own the row model), so we
  // reset here — otherwise the next `onDataRequest` fetches an out-of-range,
  // empty page (e.g. filtering while on page 5).
  const resetPageOnManual = () => {
    if (manual && paginationValue.pageIndex !== 0) setPagination({ ...paginationValue, pageIndex: 0 });
  };

  const onSortingChange: OnChangeFn<SortingState> = updater => {
    setSorting(functionalUpdate(updater, sorting));
    resetPageOnManual();
  };
  const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = updater => {
    setFilters(functionalUpdate(updater, columnFilters));
    resetPageOnManual();
  };
  const onRowSelectionChange: OnChangeFn<RowSelectionState> = updater => setSelection(functionalUpdate(updater, rowSelection));
  const onExpandedChange: OnChangeFn<ExpandedState> = updater => setExpanded(functionalUpdate(updater, expanded));
  const onPaginationChange: OnChangeFn<PaginationState> = updater => setPagination(functionalUpdate(updater, paginationValue));
  // Only reached through the `tableRef` instance (`setColumnSizing` /
  // `resetColumnSizing`); the built-in handles commit via `columnResizing` below.
  const onColumnSizingChange: OnChangeFn<ColumnSizingState> = updater => {
    if (resizingEnabled) setSizing(functionalUpdate(updater, committedSizing));
  };

  return {
    sorting,
    columnFilters,
    rowSelection,
    expanded,
    paginationValue,
    paginationControlled,
    committedSizing,
    heldSizing,
    setHeldSizing,
    heldWidths,
    columnSizing,
    setSizing,
    setResizeDraft,
    resizeDraft,
    onSortingChange,
    onColumnFiltersChange,
    onRowSelectionChange,
    onExpandedChange,
    onPaginationChange,
    onColumnSizingChange,
  };
};
