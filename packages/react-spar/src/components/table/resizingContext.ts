import type { Column, ColumnSizingState, Table as TanStackTable } from '@tanstack/react-table';
import type { MutableRefObject } from 'react';

import type { TableColumnResizingContext, TableLiveDraft, TableResizeDraft } from './context';
import { clampColumnWidth, getColumnResizeBounds, getColumnRoom, getDraftWidth, measureColumnContentWidth, resolveGrowth, type StickyLayout } from './layout';
import type { TableStore, TableWidthObserver } from './store';

/**
 * Latest-commit values the resize context reads from pointer and key events.
 * They are refs so the context (and every header cell's ref callback) keeps one
 * identity across renders.
 */
export interface ColumnResizingRefs {
  headerCellsRef: MutableRefObject<Map<string, HTMLElement>>;
  absorberColumnIdRef: MutableRefObject<string | undefined>;
  committedSizingRef: MutableRefObject<ColumnSizingState>;
  heldWidthsRef: MutableRefObject<ColumnSizingState>;
  fixedLayoutRef: MutableRefObject<boolean>;
  stickyLayoutRef: MutableRefObject<StickyLayout>;
  tableMinWidthRef: MutableRefObject<number | undefined>;
  hasSelectionRef: MutableRefObject<boolean>;
  hasExpansionRef: MutableRefObject<boolean>;
  setSizingRef: MutableRefObject<(sizing: ColumnSizingState) => void>;
  renderedDraftRef: MutableRefObject<TableResizeDraft | null>;
}

interface CreateColumnResizingContextOptions<TData> {
  table: TanStackTable<TData>;
  refs: ColumnResizingRefs;
  liveDraft: TableStore<TableLiveDraft | null>;
  widthObserver: TableWidthObserver;
  setResizeDraft: (draft: TableResizeDraft | null) => void;
}

/** Builds the context the resize handles and header cells talk to: measuring, grow plans, draft updates, commit and reset. */
export const createColumnResizingContext = <TData>({
  table,
  refs,
  liveDraft,
  widthObserver,
  setResizeDraft,
}: CreateColumnResizingContextOptions<TData>): TableColumnResizingContext => {
  const {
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
  } = refs;
  // A header cell's laid-out width; 0 when it is not mounted or not laid out.
  const measureHeader = (columnId: string | undefined) => (columnId == null ? undefined : headerCellsRef.current.get(columnId))?.getBoundingClientRect().width ?? 0;
  // Still in the auto layout (the first resize), the absorber's width there
  // says nothing about the fixed layout about to replace it, where it gets
  // what the other columns leave of the container. That budget (negative
  // when they overflow it), or undefined once fixed or when the container
  // cannot be measured.
  const getContainerBudget = (widthOf: (column: Column<TData, unknown>) => number): number | undefined => {
    if (fixedLayoutRef.current) return undefined;
    const visible = table.getVisibleLeafColumns();
    const absorber = visible.find(column => column.id === absorberColumnIdRef.current);
    const room = absorber ? getColumnRoom(headerCellsRef.current.get(absorber.id), (hasSelectionRef.current ? 1 : 0) + (hasExpansionRef.current ? 1 : 0)) : 0;
    if (!absorber || room <= 0) return undefined;
    return room - visible.reduce((sum, column) => sum + (column.id === absorber.id ? 0 : widthOf(column)), 0);
  };
  const getBaseSizing = (): ColumnSizingState => {
    const committed = committedSizingRef.current;
    // Start from every stored width so a resize never drops one the table
    // is not using right now (a hidden column, or the absorber's), but not
    // one for a column the table no longer has.
    const known = new Set(table.getAllLeafColumns().map(column => column.id));
    const base: ColumnSizingState = Object.fromEntries(Object.entries(committed).filter(([id]) => known.has(id)));
    // Still auto: freeze each unsized column at the width the browser gave
    // it, rounded up so its text does not get an ellipsis on the first touch,
    // unless the rounding would take more than the absorber can give. (Only
    // the rounding is weighed; a column the browser drew outside its own
    // min/max bounds, which is rare, still shifts the absorber by the clamp.)
    const frozen = fixedLayoutRef.current
      ? []
      : table
          .getVisibleLeafColumns()
          .filter(column => column.id !== absorberColumnIdRef.current && committed[column.id] == null)
          .map(column => ({ column, width: measureHeader(column.id) }));
    // Within the bounds `getSize()` applies, so a frozen column never jumps
    // (and no out-of-range width is stored), without the resize floor that
    // would widen a column the browser drew narrower than it.
    const freeze = (column: Column<TData, unknown>, width: number) => {
      const { minSize = 0, maxSize = Number.POSITIVE_INFINITY } = column.columnDef;
      return Math.min(maxSize, Math.max(minSize, width));
    };
    const absorber = table.getVisibleLeafColumns().find(column => column.id === absorberColumnIdRef.current);
    // Weighed against the same budget the grow plan uses: the container's
    // leftover when it can be measured, else the absorber's auto width.
    const ceiled = new Map(frozen.filter(({ width }) => width > 0).map(({ column, width }) => [column.id, freeze(column, Math.ceil(width))]));
    const budget = getContainerBudget(column => committed[column.id] ?? ceiled.get(column.id) ?? column.getSize());
    const roundingUp = frozen.reduce((sum, { width }) => sum + (Math.ceil(width) - width), 0);
    const absorberRoom = budget ?? measureHeader(absorber?.id) - roundingUp;
    const round = !absorber || absorberRoom >= getColumnResizeBounds(absorber)[0] ? Math.ceil : Math.floor;
    for (const { column, width } of frozen) {
      if (width > 0) base[column.id] = freeze(column, round(width));
    }
    // Without an absorber (`expand` mode, or every column pinned) the frozen
    // columns alone fill the table. The auto layout fit them in the
    // container, so rounding up may overflow it by a pixel or two (and show a
    // scrollbar): take that back, a pixel each, from the columns rounded up
    // the most (so each ends up closest to its drawn width), never below
    // the bounds `getSize()` applies.
    const room = absorber ? 0 : getColumnRoom(headerCellsRef.current.get(frozen[0]?.column.id ?? ''), (hasSelectionRef.current ? 1 : 0) + (hasExpansionRef.current ? 1 : 0));
    if (room > 0) {
      const total = table.getVisibleLeafColumns().reduce((sum, column) => sum + (base[column.id] ?? column.getSize()), 0);
      let overflow = Math.min(Math.ceil(total - room), Math.ceil(roundingUp));
      const byRounding = frozen
        .filter(({ width }) => width > 0)
        .map(({ column, width }) => ({ column, roundedBy: Math.ceil(width) - width }))
        .sort((a, b) => b.roundedBy - a.roundedBy || (base[b.column.id] ?? 0) - (base[a.column.id] ?? 0));
      for (const { column } of byRounding) {
        if (overflow <= 0) break;
        const trimmed = freeze(column, (base[column.id] ?? 0) - 1);
        if (trimmed === base[column.id]) continue;
        base[column.id] = trimmed;
        overflow -= 1;
      }
    }
    // Already fixed: an unsized column renders at its `getSize()`.
    for (const column of table.getVisibleLeafColumns()) {
      if (column.id !== absorberColumnIdRef.current && base[column.id] == null) base[column.id] = column.getSize();
    }
    return base;
  };
  const getGrowPlan: TableColumnResizingContext['getGrowPlan'] = (columnId, base, shrunkBy = 0, contentWidths = new Map()) => {
    const visible = table.getVisibleLeafColumns();
    const absorberId = absorberColumnIdRef.current;
    const absorber = visible.find(candidate => candidate.id === absorberId);
    // On the first resize, what the frozen columns leave of the container
    // (nothing when they already overflow it, so only the donors give way).
    const budget = getContainerBudget(candidate => base[candidate.id] ?? candidate.getSize());
    const absorberWidth = budget ?? measureHeader(absorber?.id);
    // Nothing laid out to measure: leave growing unbounded.
    if (!absorber || (budget == null && absorberWidth <= 0) || absorber.id === columnId) return { absorberSpare: Number.POSITIVE_INFINITY, absorberExtra: 0, donors: [] };
    // May go below the floor (an earlier shrink in this drag already freed
    // more than the absorber has): then the absorber has nothing to spare.
    const available = absorberWidth - Math.max(0, shrunkBy);
    // The width a column's content needs (its header and rendered cells at
    // `max-content`, so its text stays whole). Measured only for the columns
    // that may give way: once per drag (the plan is kept for the drag), and
    // once per run of key presses (the handle passes the same cache).
    const contentWidthOf = (columnId: string) => {
      const cached = contentWidths.get(columnId);
      if (cached != null) return cached;
      const measured = measureColumnContentWidth(headerCellsRef.current.get(columnId));
      contentWidths.set(columnId, measured);
      return measured;
    };
    // What a column of this width gives up: `spare` down to its content
    // width, then `extra` on down to its min width, so the first pass keeps
    // text whole and the second keeps the handle moving once none is left.
    const giveOf = (column: (typeof visible)[number], width: number) => {
      const min = getColumnResizeBounds(column)[0];
      const spare = Math.max(0, Math.floor(width - Math.max(min, contentWidthOf(column.id))));
      return { spare, extra: Math.max(0, Math.floor(width - min)) - spare };
    };
    // Only columns between this one and the absorber give way, nearest
    // first: each of them has a handle on that same side to win its width
    // back, and a column beyond the absorber is never touched.
    const index = visible.findIndex(candidate => candidate.id === columnId);
    const absorberIndex = visible.indexOf(absorber);
    const between = index < absorberIndex ? visible.slice(index + 1, absorberIndex) : visible.slice(absorberIndex + 1, index).reverse();
    const donors = between
      .filter(candidate => candidate.id !== absorber.id && candidate.getCanResize() && !stickyLayoutRef.current.has(candidate.id) && base[candidate.id] != null)
      .map(candidate => {
        const width = base[candidate.id] as number;
        return { id: candidate.id, width, ...giveOf(candidate, width) };
      })
      .filter(donor => donor.spare + donor.extra > 0);
    const { spare: absorberSpare, extra: absorberExtra } = giveOf(absorber, available);
    return { absorberSpare, absorberExtra, donors };
  };
  return {
    getBaseSizing,
    getGrowPlan,
    setDraft: draft => {
      const rendered = renderedDraftRef.current;
      // Fast path: a later move of the same drag. Only the affected header
      // cells (`table-layout: fixed` sizes columns from the first row) and the
      // table's min-width change; unpinned columns move no sticky offset.
      if (draft && rendered && draft.base === rendered.base && draft.columnId === rendered.columnId && !stickyLayoutRef.current.has(draft.columnId)) {
        const ids = new Set([rendered.columnId, ...Object.keys(rendered.donors ?? {}), ...Object.keys(draft.donors ?? {})]);
        let delta = 0;
        for (const id of ids) delta += (getDraftWidth(draft, id) ?? 0) - (getDraftWidth(rendered, id) ?? 0);
        liveDraft.set({ draft, minWidth: (tableMinWidthRef.current ?? 0) + delta });
        return;
      }
      // Rendered in full; the live draft goes once React commits it.
      if (draft === rendered) liveDraft.set(null);
      else setResizeDraft(draft);
    },
    liveDraft,
    observeWidth: widthObserver.observe,
    commit: sizing => setSizingRef.current(sizing),
    reset: columnId => {
      const committed = committedSizingRef.current;
      // Held widths travel with the commit, like a drag's base carries them.
      const { [columnId]: stored, ...rest } = { ...heldWidthsRef.current, ...committed };
      const column = table.getVisibleLeafColumns().find(candidate => candidate.id === columnId);
      // Dropping the width returns the column to its declared `width`, or —
      // when nothing else stays sized — the whole table to its natural auto
      // layout. Otherwise an undeclared column would sit at the 150px
      // default (stored or not), so fit it to its content instead.
      const staysFixed = table.getVisibleLeafColumns().some(candidate => candidate.id !== absorberColumnIdRef.current && rest[candidate.id] != null);
      const fitted = column && staysFixed && column.columnDef.meta?.width == null ? measureColumnContentWidth(headerCellsRef.current.get(columnId)) : 0;
      if (column && fitted > 0) {
        // Growing to fit takes room like a drag does (absorber first, then
        // the columns between this one and the absorber), so it never pushes
        // the table past its container; the content is cut short instead.
        const current = Math.round(column.getSize());
        const desired = clampColumnWidth(column, fitted);
        const { width, donors } = desired > current ? resolveGrowth(current, desired, getGrowPlan(columnId, getBaseSizing())) : { width: desired, donors: undefined };
        if (width !== stored || donors) setSizingRef.current({ ...rest, ...donors, [columnId]: width });
        return;
      }
      if (stored != null) setSizingRef.current(rest);
    },
    registerHeaderCell: (columnId, element) => {
      if (element) headerCellsRef.current.set(columnId, element);
      else headerCellsRef.current.delete(columnId);
    },
  };
};
