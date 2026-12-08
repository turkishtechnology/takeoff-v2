import { useEffect } from 'react';
import {
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnSizingState,
  type ExpandedState,
  type OnChangeFn,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from '@tanstack/react-table';

import type { TableProps } from './types';

interface UseTableInstanceOptions<TData> {
  data: TData[];
  columns: ColumnDef<TData>[];
  getRowId: TableProps<TData>['getRowId'];
  getSubRows: TableProps<TData>['getSubRows'];
  tableRef: TableProps<TData>['tableRef'];
  manual: boolean;
  state: {
    sorting: SortingState;
    columnFilters: ColumnFiltersState;
    rowSelection: RowSelectionState;
    expanded: ExpandedState;
    pagination: PaginationState;
    columnSizing: ColumnSizingState;
  };
  handlers: {
    onSortingChange: OnChangeFn<SortingState>;
    onColumnFiltersChange: OnChangeFn<ColumnFiltersState>;
    onRowSelectionChange: OnChangeFn<RowSelectionState>;
    onExpandedChange: OnChangeFn<ExpandedState>;
    onPaginationChange: OnChangeFn<PaginationState>;
    onColumnSizingChange: OnChangeFn<ColumnSizingState>;
  };
  resizingEnabled: boolean;
  hasSortableColumn: boolean;
  multiSort: boolean | undefined;
  hasSelection: boolean;
  selectionMode: 'single' | 'multiple' | undefined;
  hasColumnFilters: boolean;
  hasExpansion: boolean;
  paginationEnabled: boolean;
  rowCount: number | undefined;
}

/** Builds the TanStack table from the resolved state and flags, and hands the live instance to `tableRef`. */
export const useTableInstance = <TData>({
  data,
  columns,
  getRowId,
  getSubRows,
  tableRef,
  manual,
  state,
  handlers,
  resizingEnabled,
  hasSortableColumn,
  multiSort,
  hasSelection,
  selectionMode,
  hasColumnFilters,
  hasExpansion,
  paginationEnabled,
  rowCount,
}: UseTableInstanceOptions<TData>) => {
  const { sorting, columnFilters, rowSelection, expanded, pagination: paginationValue, columnSizing } = state;
  const { onSortingChange, onColumnFiltersChange, onRowSelectionChange, onExpandedChange, onPaginationChange, onColumnSizingChange } = handlers;

  const table = useReactTable({
    data,
    columns,
    getRowId: (row, index) => getRowId(row, index),
    state: {
      sorting,
      columnFilters,
      rowSelection,
      expanded,
      pagination: paginationValue,
      columnSizing,
    },
    onSortingChange,
    onColumnFiltersChange,
    onRowSelectionChange,
    onExpandedChange,
    onPaginationChange,
    onColumnSizingChange,
    // The resize handles are v2-owned (pointer capture, keyboard, measured
    // start widths), so TanStack's own `getResizeHandler` is never used — this
    // flag only feeds `column.getCanResize()`.
    enableColumnResizing: resizingEnabled,
    // Table-level sort switch. Per-column `sortable` is the real gate
    // (`column.getCanSort()` ANDs both), so a `sorting` config without any
    // `sortable` column makes no header interactive — keying off the columns
    // alone is sufficient and avoids implying otherwise.
    enableSorting: hasSortableColumn,
    enableMultiSort: multiSort ?? false,
    enableRowSelection: hasSelection,
    enableMultiRowSelection: selectionMode === 'multiple',
    enableColumnFilters: hasColumnFilters,
    manualSorting: manual,
    manualFiltering: manual,
    manualPagination: manual,
    autoResetPageIndex: !manual,
    rowCount: manual ? rowCount : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: manual ? undefined : getSortedRowModel(),
    getFilteredRowModel: manual ? undefined : getFilteredRowModel(),
    getExpandedRowModel: hasExpansion ? getExpandedRowModel() : undefined,
    getPaginationRowModel: paginationEnabled && !manual ? getPaginationRowModel() : undefined,
    getSubRows,
    getRowCanExpand: hasExpansion && !getSubRows ? () => true : undefined,
  });

  // Optional imperative escape hatch — hand the consumer the live instance for
  // rare needs and `getExportRows()` (RFC §2.3, §5). No `@Method` surface.
  useEffect(() => {
    if (!tableRef) return;
    if (typeof tableRef === 'function') tableRef(table);
    else tableRef.current = table;
    return () => {
      if (typeof tableRef === 'function') tableRef(null);
      else tableRef.current = null;
    };
  }, [tableRef, table]);

  return table;
};
