import { useMemo } from 'react';
import type { ColumnSizingState, Table as TanStackTable } from '@tanstack/react-table';

import { UTILITY_COLUMN_WIDTH } from './defaults';
import { buildOrderedColumns, computeStickyLayout, getAbsorberColumnId, getColumnResizeBounds } from './layout';

interface UseColumnLayoutOptions<TData> {
  table: TanStackTable<TData>;
  tanstackColumns: unknown[];
  hasSelection: boolean;
  hasExpansion: boolean;
  columnSizing: ColumnSizingState;
  resizingEnabled: boolean;
  expandMode: boolean;
}

/**
 * Derived column layout: sticky offsets, the absorber column, whether the fixed
 * table layout is on, the table's min-width floor, and each handle's edge.
 */
export const useColumnLayout = <TData>({ table, tanstackColumns, hasSelection, hasExpansion, columnSizing, resizingEnabled, expandMode }: UseColumnLayoutOptions<TData>) => {
  // `table` keeps one identity for its lifetime, so the inputs that change a
  // column's size (`columnSizing`) are listed explicitly.
  const stickyLayout = useMemo(
    () => computeStickyLayout(buildOrderedColumns(table, { hasSelection, hasExpansion })),
    [table, tanstackColumns, hasSelection, hasExpansion, columnSizing],
  );

  const visibleColumns = table.getVisibleLeafColumns();
  const absorberColumnId = resizingEnabled && !expandMode ? getAbsorberColumnId(visibleColumns) : undefined;
  // Until a user sizes a column the table keeps its natural auto layout; from
  // the first resize on, widths are explicit and `table-layout: fixed` honors
  // them (a column can shrink below its content and the absorber column takes
  // the slack). Only a width that takes effect counts: one stored for the
  // absorber or for a hidden column leaves the natural layout alone.
  const fixedLayout = resizingEnabled && visibleColumns.some(column => column.id !== absorberColumnId && columnSizing[column.id] != null);
  // Under `table-layout: fixed` the table fills its container and the absorber
  // gets whatever the sized columns leave. Once they need more than that, this
  // floor keeps the absorber at its min width and the viewport scrolls instead.
  const tableMinWidth = fixedLayout
    ? visibleColumns.reduce((sum, column) => sum + (column.id === absorberColumnId ? getColumnResizeBounds(column)[0] : column.getSize()), 0) +
      ((hasSelection ? 1 : 0) + (hasExpansion ? 1 : 0)) * UTILITY_COLUMN_WIDTH
    : undefined;

  // Each resizable column's handle edge, worked out once per layout rather
  // than by every header cell scanning the visible columns. The handle sits on
  // the edge that faces the absorber, the column that takes up the slack: a
  // column before it grows toward the inline end (handle on its end edge), one
  // after it toward the inline start (handle on its start edge), so the edge
  // under the pointer is always the one that moves. The absorber itself has
  // none. Without an absorber the last column has none either in `fit` mode
  // (every column pinned: its end edge is the table's), but does in `expand`
  // mode, where dragging it widens the table.
  const resizeEdges = useMemo(() => {
    if (!resizingEnabled) return undefined;
    const edges = new Map<string, 'start' | 'end'>();
    const absorberIndex = absorberColumnId == null ? -1 : visibleColumns.findIndex(column => column.id === absorberColumnId);
    visibleColumns.forEach((column, index) => {
      if (!column.getCanResize() || index === absorberIndex) return;
      const edge = absorberIndex >= 0 && index > absorberIndex ? 'start' : 'end';
      if (edge === 'end' && !expandMode && index === visibleColumns.length - 1) return;
      edges.set(column.id, edge);
    });
    return edges;
  }, [resizingEnabled, visibleColumns, absorberColumnId, expandMode]);

  return { stickyLayout, visibleColumns, absorberColumnId, fixedLayout, tableMinWidth, resizeEdges };
};
