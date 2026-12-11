import { useMemo, useState, type UIEventHandler } from 'react';

import { composeRootAttrs, useSlots } from '../../core';
import { useComponentTheme } from '../../provider';
import { resolveLabels } from '../../utils';
import { Spinner } from '../spinner';

import { TableBase } from './base';
import { TableProvider, type TableContextValue } from './context';
import { DEFAULT_LABELS, DEFAULT_PAGE_SIZE_OPTIONS, DEFAULT_SIZE } from './defaults';
import { toTanStackColumns } from './columns';
import { TableBody } from './TableBody';
import { TableGrid } from './TableGrid';
import { TableHeader } from './TableHeader';
import { TablePagination } from './TablePagination';
import type { TableProps } from './types';
import { useColumnLayout } from './useColumnLayout';
import { useColumnResizing } from './useColumnResizing';
import { usePaginationSync } from './usePaginationSync';
import { useServerDataRequest } from './useServerDataRequest';
import { useTableInstance } from './useTableInstance';
import { useTableState } from './useTableState';

export const Table = <TData,>(props: TableProps<TData>) => {
  const theme = useComponentTheme('Table');

  const { rootAttrs, rest } = composeRootAttrs(TableBase, props as TableProps, theme, {
    // Visual vocabulary lives on the root so recipes cascade
    // to the portal-free table descendants. `data-loading` mirrors the
    // boolean-presence convention (rule 5).
    stateAttrs: ({ size = DEFAULT_SIZE, striped, bordered, stickyHeader, loading }) => ({
      'data-size': size,
      'data-striped': striped ? '' : undefined,
      'data-bordered': bordered ? '' : undefined,
      'data-sticky-header': stickyHeader ? '' : undefined,
      'data-loading': loading ? '' : undefined,
    }),
  });

  const {
    data,
    columns,
    getRowId,
    manual = false,
    loading = false,
    size = DEFAULT_SIZE,
    striped = false,
    bordered = false,
    stickyHeader = false,
    selection,
    sorting: sortingConfig,
    filtering,
    expansion,
    pagination,
    columnResizing,
    onDataRequest,
    emptyState,
    getSubRows,
    tableRef,
    ref,
  } = rest;

  // `classNames` / `slotProps` are stripped from `rest` by `composeRootAttrs`,
  // so read them off the original props for the slot composer below.
  const { classNames, slotProps } = props;

  const tanstackColumns = useMemo(() => toTanStackColumns(columns), [columns]);

  // ── Feature flags ────────────────────────────────────────────────────────
  const hasSelection = !!selection;
  const selectionMode = selection?.mode;
  const hasExpansion = !!expansion;
  // Tree mode (sub-rows) vs detail-panel mode (`expansion.render`) are exclusive
  // expansion shapes; sub-rows win so a row never renders both at once.
  const treeMode = !!getSubRows;
  const hasColumnFilters = !!filtering || columns.some(column => !!column.filter);
  const hasSortableColumn = columns.some(column => !!column.sortable);
  const paginationConfig = typeof pagination === 'object' ? pagination : undefined;
  const paginationEnabled = pagination === true || !!paginationConfig;
  const pageSizeOptions = paginationConfig?.pageSizeOptions ?? DEFAULT_PAGE_SIZE_OPTIONS;
  // `labels` is merged per key rather than taken from the shallow props merge,
  // so read both layers off the originals.
  // Layers defaults <- provider `defaultProps.labels` <- instance `labels`.
  const themeLabels = theme?.defaultProps?.labels;
  const labels = useMemo(() => resolveLabels(DEFAULT_LABELS, themeLabels, props.labels), [themeLabels, props.labels]);
  const [tableViewportScrolled, setTableViewportScrolled] = useState(false);
  const resizingConfig = typeof columnResizing === 'object' ? columnResizing : undefined;
  const resizingEnabled = columnResizing === true || !!resizingConfig;
  const resizeMode = resizingConfig?.mode ?? 'fit';
  // `expand`: no column takes up the slack; the table is as wide as its
  // columns and its container scrolls once they need more.
  const expandMode = resizeMode === 'expand';

  // ── Controlled/uncontrolled state slices ─────────────────────────────────
  const state = useTableState({ manual, sortingConfig, filtering, selection, expansion, paginationConfig, resizingConfig, resizingEnabled });
  const {
    sorting,
    columnFilters,
    paginationValue,
    paginationControlled,
    columnSizing,
    committedSizing,
    heldSizing,
    setHeldSizing,
    heldWidths,
    setSizing,
    resizeDraft,
    setResizeDraft,
  } = state;

  const table = useTableInstance({
    data,
    columns: tanstackColumns,
    getRowId,
    getSubRows,
    tableRef,
    manual,
    state: { sorting, columnFilters, rowSelection: state.rowSelection, expanded: state.expanded, pagination: paginationValue, columnSizing },
    handlers: state,
    resizingEnabled,
    hasSortableColumn,
    multiSort: sortingConfig?.multi,
    hasSelection,
    selectionMode,
    hasColumnFilters,
    hasExpansion,
    paginationEnabled,
    rowCount: paginationConfig?.rowCount,
  });

  useServerDataRequest({ manual, onDataRequest, paginationValue, sorting, columnFilters });
  usePaginationSync({ table, paginationControlled, paginationConfig });

  const slotAttrs: TableContextValue['slotAttrs'] = useSlots(TableBase, theme, { slotProps, classNames });

  const { stickyLayout, visibleColumns, absorberColumnId, fixedLayout, tableMinWidth, resizeEdges } = useColumnLayout({
    table,
    tanstackColumns,
    hasSelection,
    hasExpansion,
    columnSizing,
    resizingEnabled,
    expandMode,
  });

  const columnResizingContext = useColumnResizing({
    table,
    resizingEnabled,
    hasSelection,
    hasExpansion,
    stickyLayout,
    fixedLayout,
    absorberColumnId,
    tableMinWidth,
    visibleColumns,
    columnSizing,
    committedSizing,
    heldSizing,
    setHeldSizing,
    heldWidths,
    setSizing,
    resizeDraft,
    setResizeDraft,
  });

  const totalColumnCount = tanstackColumns.length + (hasSelection ? 1 : 0) + (hasExpansion ? 1 : 0);

  const contextValue: TableContextValue = {
    table,
    size,
    striped,
    bordered,
    stickyHeader,
    loading,
    hasSelection,
    selectionMode,
    hasExpansion,
    treeMode,
    expansionRender: expansion?.render,
    hasColumnFilters,
    stickyLayout,
    fixedLayout,
    absorberColumnId,
    resizeMode,
    resizeEdges,
    columnResizing: columnResizingContext,
    totalColumnCount,
    emptyState,
    paginationEnabled,
    pageSizeOptions,
    labels,
    slotAttrs,
  };

  const tableViewportAttrs = slotAttrs('tableViewport');
  const handleTableViewportScroll: UIEventHandler<HTMLDivElement> = event => {
    tableViewportAttrs.onScroll?.(event);
    const nextScrolled = event.currentTarget.scrollTop > 0;
    setTableViewportScrolled(current => (current === nextScrolled ? current : nextScrolled));
  };

  const tableAttrs = slotAttrs('table');
  // One element identity per render of Table, so a live-draft render of the
  // grid alone leaves the header and body untouched.
  const tableChildren = (
    <>
      <TableHeader />
      <TableBody />
    </>
  );

  return (
    <TableProvider value={contextValue}>
      <div {...rootAttrs} ref={ref} data-fixed-layout={fixedLayout ? '' : undefined} data-resize-mode={resizingEnabled ? resizeMode : undefined}>
        <div {...tableViewportAttrs} data-scrolled={tableViewportScrolled ? '' : undefined} onScroll={handleTableViewportScroll}>
          <TableGrid attrs={tableAttrs} minWidth={tableMinWidth} expandMode={expandMode} liveDraft={columnResizingContext?.liveDraft} busy={!!loading}>
            {tableChildren}
          </TableGrid>
        </div>
        {paginationEnabled && <TablePagination />}
        {loading && (
          // No `aria-hidden`: the Spar Spinner ships `role="status"`, named by
          // `labels.loading` (or Spinner's own default), so the overlay politely
          // announces the loading transition (the table also carries `aria-busy`).
          <div {...slotAttrs('loading')}>
            <Spinner aria-label={labels.loading} />
          </div>
        )}
      </div>
    </TableProvider>
  );
};

Table.displayName = 'Table';
