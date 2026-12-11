import { useLayoutEffect, useEffect, useMemo, useRef } from 'react';
import type { ColumnSizingState, Table as TanStackTable, Column } from '@tanstack/react-table';

import type { TableColumnResizingContext, TableLiveDraft, TableResizeDraft } from './context';
import { clampColumnWidth, getColumnResizeBounds, getColumnRoom, type StickyLayout } from './layout';
import { createColumnResizingContext, type ColumnResizingRefs } from './resizingContext';
import { createTableStore, createWidthObserver } from './store';

interface UseColumnResizingOptions<TData> {
  table: TanStackTable<TData>;
  resizingEnabled: boolean;
  hasSelection: boolean;
  hasExpansion: boolean;
  stickyLayout: StickyLayout;
  fixedLayout: boolean;
  absorberColumnId: string | undefined;
  tableMinWidth: number | undefined;
  visibleColumns: Column<TData, unknown>[];
  columnSizing: ColumnSizingState;
  committedSizing: ColumnSizingState;
  heldSizing: ColumnSizingState;
  setHeldSizing: (sizing: ColumnSizingState) => void;
  heldWidths: ColumnSizingState;
  setSizing: (sizing: ColumnSizingState) => void;
  resizeDraft: TableResizeDraft | null;
  setResizeDraft: (draft: TableResizeDraft | null) => void;
}

/**
 * Wires the column-resize machinery: the refs that follow each commit, the live
 * draft store, the held widths for a column that stopped being the absorber,
 * and the context the resize handles and header cells read.
 */
export const useColumnResizing = <TData>({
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
}: UseColumnResizingOptions<TData>): TableColumnResizingContext | undefined => {
  const absorberColumnIdRef = useRef(absorberColumnId);

  // Header `<th>`s by column id, so the first resize can read the auto layout.
  const headerCellsRef = useRef(new Map<string, HTMLElement>());
  const committedSizingRef = useRef(committedSizing);
  const heldWidthsRef = useRef(heldWidths);
  const fixedLayoutRef = useRef(fixedLayout);
  const stickyLayoutRef = useRef(stickyLayout);
  const tableMinWidthRef = useRef(tableMinWidth);
  const hasSelectionRef = useRef(hasSelection);
  const hasExpansionRef = useRef(hasExpansion);
  // Its identity follows an inline `onChange`; read through a ref so the resize
  // context (and every header cell's ref callback) keeps one identity.
  const setSizingRef = useRef(setSizing);
  // The resize context reads the layout React last committed (from pointer and
  // key events), so these follow each commit rather than each render.
  useLayoutEffect(() => {
    absorberColumnIdRef.current = absorberColumnId;
    committedSizingRef.current = committedSizing;
    heldWidthsRef.current = heldWidths;
    fixedLayoutRef.current = fixedLayout;
    stickyLayoutRef.current = stickyLayout;
    tableMinWidthRef.current = tableMinWidth;
    hasSelectionRef.current = hasSelection;
    hasExpansionRef.current = hasExpansion;
    setSizingRef.current = setSizing;
  });
  // The draft React last rendered, and the newer one drawn on top of it
  // through the live-draft store (see `setDraft`).
  const renderedDraftRef = useRef<TableResizeDraft | null>(null);
  const liveDraft = useMemo(() => createTableStore<TableLiveDraft | null>(null), []);
  // One `ResizeObserver` for every handle of this table.
  const widthObserver = useMemo(() => createWidthObserver(), []);
  useEffect(() => () => widthObserver.disconnect(), [widthObserver]);
  // Set once React has committed the draft: until then the header cells still
  // show the previous one, so a live draft only builds on a rendered one. The
  // live draft it replaces is dropped here, before paint.
  useLayoutEffect(() => {
    renderedDraftRef.current = resizeDraft;
    liveDraft.set(null);
  }, [resizeDraft, liveDraft]);

  // The fixed layout as last committed: the absorber and every other visible
  // column's size. When another column becomes the absorber and the old one
  // stays visible without a stored width, hold it at the width it had (see
  // `heldSizing`), worked out from the container rather than measured on
  // every render.
  const previousLayoutRef = useRef<{ absorberId: string; sizes: Map<string, number> } | undefined>(undefined);
  useLayoutEffect(() => {
    // Let go of held widths once they are stored (or nothing is stored any
    // more), so a later stored sizing without them cannot bring them back.
    const heldIds = Object.keys(heldSizing);
    if (heldIds.length > 0 && heldIds.some(id => committedSizing[id] != null || Object.keys(committedSizing).length === 0)) {
      setHeldSizing(heldWidths);
      return;
    }
    const previous = previousLayoutRef.current;
    const visible = table.getVisibleLeafColumns();
    previousLayoutRef.current =
      fixedLayout && absorberColumnId ? { absorberId: absorberColumnId, sizes: new Map(visible.map(column => [column.id, column.getSize()])) } : undefined;
    if (!fixedLayout || !previous || previous.absorberId === absorberColumnId) return;
    if (committedSizing[previous.absorberId] != null || heldWidths[previous.absorberId] != null) return;
    const column = visible.find(candidate => candidate.id === previous.absorberId);
    const room = column ? getColumnRoom(headerCellsRef.current.get(column.id), (hasSelection ? 1 : 0) + (hasExpansion ? 1 : 0)) : 0;
    if (!column || room <= 0) return;
    // The old absorber had what the other columns left of the container (the
    // fixed layout fills it exactly, or the absorber sat at its floor). The
    // container is read now, in the commit that changed the absorber: should
    // it change width in that same commit (a parent resize, a vertical
    // scrollbar appearing), the held width is off by that difference.
    let previousWidth = room;
    for (const [id, size] of previous.sizes) if (id !== previous.absorberId) previousWidth -= size;
    // Columns added (or shown) since: hand each its own size out of the old
    // absorber's slack instead of squeezing the new absorber to its min, as far
    // as the old absorber's own floor allows.
    const handOver = visible.reduce((sum, candidate) => sum + (previous.sizes.has(candidate.id) ? 0 : candidate.getSize()), 0);
    const width = Math.max(getColumnResizeBounds(column)[0], Math.round(previousWidth) - handOver);
    setHeldSizing({ ...heldWidths, [previous.absorberId]: clampColumnWidth(column, width) });
  }, [table, fixedLayout, absorberColumnId, visibleColumns, columnSizing, committedSizing, heldSizing, heldWidths, hasSelection, hasExpansion]);

  const columnResizingContext = useMemo<TableColumnResizingContext | undefined>(() => {
    if (!resizingEnabled) return undefined;
    const refs: ColumnResizingRefs = {
      headerCellsRef,
      absorberColumnIdRef,
      committedSizingRef,
      heldWidthsRef,
      fixedLayoutRef,
      stickyLayoutRef,
      tableMinWidthRef,
      hasSelectionRef,
      hasExpansionRef,
      setSizingRef,
      renderedDraftRef,
    };
    return createColumnResizingContext({ table, refs, liveDraft, widthObserver, setResizeDraft });
  }, [resizingEnabled, table, liveDraft, widthObserver]);

  return columnResizingContext;
};
