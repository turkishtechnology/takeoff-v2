import type { CSSProperties } from 'react';
import type { Column, ColumnSizingState, Table as TanStackTable } from '@tanstack/react-table';

import { isDevelopment } from '../../utils';

import { EXPAND_COLUMN_KEY, SELECTION_COLUMN_KEY } from './columns';
import type { TableGrowPlan, TableResizeDraft } from './context';
import { DEFAULT_COLUMN_WIDTH, DEFAULT_MIN_COLUMN_WIDTH, UTILITY_COLUMN_WIDTH } from './defaults';
import type { TableStickySide } from './types';

export interface OrderedColumn {
  key: string;
  side?: TableStickySide;
  width: number;
}

export interface StickyColumnPlacement {
  side: TableStickySide;
  /** Distance in px from the pinned edge. */
  offset: number;
}

/** Resolved sticky placement per column key (only sticky columns are present). */
export type StickyLayout = Map<string, StickyColumnPlacement>;

/** Pinned to the edge the columns start from: `left`, or the direction-relative `start`. */
const isLeadingSide = (side: TableStickySide | undefined): side is 'left' | 'start' => side === 'left' || side === 'start';

/** Pinned to the edge the columns end at: `right`, or the direction-relative `end`. */
const isTrailingSide = (side: TableStickySide | undefined): side is 'right' | 'end' => side === 'right' || side === 'end';

/**
 * Compute each sticky column's edge offset. Left-pinned columns accumulate the
 * widths of preceding left-pinned columns; right-pinned columns accumulate the
 * widths of following right-pinned columns. `start` and `end` are the same two
 * groups, measured from the inline-start and inline-end edges instead, so they
 * land on the right and left edges of a right-to-left table. The offset/z-index math owner is
 * the scroll-container part, per RFC §6.5 ("Zorunlu styling-contract uyarısı").
 *
 * **Constraint: pinned columns must be contiguous against their edge.** The
 * offset of a left-pinned column is the sum of *all* preceding left-pinned
 * widths — it assumes no unpinned column sits between them. Pinning a
 * non-contiguous set (e.g. columns 1 and 3 left, 2 unpinned) makes the later
 * pinned column overlap the unpinned one it scrolls over. Dev builds warn when
 * this is detected (see {@link warnNonContiguousPinning}); the layout is still
 * computed best-effort.
 */
export const computeStickyLayout = (ordered: OrderedColumn[]): StickyLayout => {
  const layout: StickyLayout = new Map();

  if (isDevelopment()) warnNonContiguousPinning(ordered);

  let leftOffset = 0;
  for (const column of ordered) {
    if (isLeadingSide(column.side)) {
      layout.set(column.key, { side: column.side, offset: leftOffset });
      leftOffset += column.width;
    }
  }

  let rightOffset = 0;
  for (let i = ordered.length - 1; i >= 0; i -= 1) {
    const column = ordered[i];
    if (column && isTrailingSide(column.side)) {
      layout.set(column.key, { side: column.side, offset: rightOffset });
      rightOffset += column.width;
    }
  }

  return layout;
};

/**
 * Dev-only guard: warn when pinned columns are not contiguous against their
 * edge. Left pins must form a prefix of the visual order and right pins a
 * suffix; an unpinned column between two same-edge pins breaks the offset math.
 */
const warnNonContiguousPinning = (ordered: OrderedColumn[]): void => {
  // Left pins must be a contiguous prefix: once a non-left column appears, no
  // later column may be left-pinned.
  let seenNonLeft = false;
  for (const column of ordered) {
    if (isLeadingSide(column.side)) {
      if (seenNonLeft) return warnPinning(column.side);
    } else {
      seenNonLeft = true;
    }
  }

  // Right pins must be a contiguous suffix: scanning from the end, once a
  // non-right column appears, no earlier column may be right-pinned.
  let seenNonRight = false;
  for (let i = ordered.length - 1; i >= 0; i -= 1) {
    const column = ordered[i];
    if (column && isTrailingSide(column.side)) {
      if (seenNonRight) return warnPinning(column.side);
    } else {
      seenNonRight = true;
    }
  }
};

const warnPinning = (side: TableStickySide): void => {
  // eslint-disable-next-line no-console
  console.error(
    `[Table] Non-contiguous ${side} column pinning detected. Pinned columns must ` +
      `be contiguous against the ${side} edge (no unpinned column between them); ` +
      'otherwise the sticky offset math overlaps the unpinned column. Move the pinned ' +
      'columns together or unpin the gap.',
  );
};

/**
 * Build the ordered visual-column descriptor list (leading utility cells, then
 * data columns) that feeds {@link computeStickyLayout}. Utility cells inherit
 * left-pinning only when at least one data column is left-pinned, so the pinned
 * group stays contiguous against the left edge.
 */
export const buildOrderedColumns = <TData>(table: TanStackTable<TData>, options: { hasSelection: boolean; hasExpansion: boolean }): OrderedColumn[] => {
  const leaf = table.getVisibleLeafColumns();
  // The utility cells join the leading pins under the same value (`left` or
  // `start`), so the whole group is offset from one edge.
  const utilitySide: TableStickySide | undefined = leaf.map(column => column.columnDef.meta?.sticky).find(isLeadingSide);

  // Visual order is selection → expand → data; the layout and every render
  // part follow this ordering.
  const ordered: OrderedColumn[] = [];
  if (options.hasSelection) ordered.push({ key: SELECTION_COLUMN_KEY, side: utilitySide, width: UTILITY_COLUMN_WIDTH });
  if (options.hasExpansion) ordered.push({ key: EXPAND_COLUMN_KEY, side: utilitySide, width: UTILITY_COLUMN_WIDTH });

  for (const column of leaf) {
    ordered.push({
      key: column.id,
      side: column.columnDef.meta?.sticky,
      width: column.getSize() || DEFAULT_COLUMN_WIDTH,
    });
  }

  return ordered;
};

export interface StickyCellResult {
  style?: CSSProperties;
  dataSticky?: TableStickySide;
}

/**
 * Resolve the inline positioning for one cell. The 3-layer z-index order (body
 * sticky-column < sticky header < top-left corner) and the per-edge offset are
 * owned here, per the styling-contract requirement in RFC §6.5. Opaque
 * backgrounds + the `border-collapse: separate` border workaround are recipe
 * concerns downstream (this package ships no CSS), keyed off `data-sticky` /
 * `data-sticky-header`.
 */
export const resolveStickyCell = (layout: StickyLayout, key: string, options: { isHeader: boolean; stickyHeader: boolean }): StickyCellResult => {
  const placement = layout.get(key);
  const isStickyColumn = !!placement;
  const stickyHeaderActive = options.isHeader && options.stickyHeader;

  if (!isStickyColumn && !stickyHeaderActive) return {};

  // Built as a plain record then cast: assigning to `CSSProperties` keys
  // directly trips the dts-rollup type worker on some `csstype` resolutions.
  const style: Record<string, string | number> = { position: 'sticky' };
  if (placement) {
    // `left` / `right` are physical offsets; `start` / `end` follow the table's
    // text direction.
    const edge = { left: 'left', right: 'right', start: 'insetInlineStart', end: 'insetInlineEnd' }[placement.side];
    style[edge] = placement.offset;
  }
  if (stickyHeaderActive) style.top = 0;
  style.zIndex = isStickyColumn && stickyHeaderActive ? 3 : stickyHeaderActive ? 2 : 1;

  return { style: style as CSSProperties, dataSticky: placement?.side };
};

/**
 * Resolve a cell's explicit width style. A column gets a fixed `width` only when
 * it declares one (`meta.width`), is sticky (pinned columns must be measured
 * for the offset math), or the table is in its user-sized `fixedLayout` (every
 * column then carries its width so `table-layout: fixed` honors it — except the
 * `absorberColumnId` column, which stays auto and takes up the leftover space).
 * Shared by the body and header cell renderers so the two stay in lockstep.
 * Returns `undefined` when the column is auto-width.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const resolveCellWidth = (column: Column<any, unknown>, stickyLayout: StickyLayout, fixedLayout = false, absorberColumnId?: string): CSSProperties | undefined => {
  if (fixedLayout && column.id === absorberColumnId) return undefined;
  const hasWidth = fixedLayout || column.columnDef.meta?.width != null || stickyLayout.has(column.id);
  return hasWidth ? { width: column.getSize() } : undefined;
};

/**
 * The column that absorbs the leftover width of a user-sized table. Pinned
 * columns are never picked (they need their width for the offset math). Among
 * the rest, the last one without a declared `width` wins, so a fixed-width
 * column such as a trailing actions column keeps its width; when every one
 * declares a width, the last one takes the slack. It is never user-resized, so
 * the table's overall width never changes when another column is: the absorber
 * widens or narrows instead. `undefined` when every column is pinned.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getAbsorberColumnId = (columns: Column<any, unknown>[]): string | undefined => {
  const unpinned = columns.filter(column => column.columnDef.meta?.sticky == null).reverse();
  return (unpinned.find(column => column.columnDef.meta?.width == null) ?? unpinned[0])?.id;
};

/** The `[min, max]` px range a user resize of this column is clamped to. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getColumnResizeBounds = (column: Column<any, unknown>): [number, number] => {
  const meta = column.columnDef.meta;
  // Without an explicit `minWidth`, a column declared narrower than the default
  // min keeps its own width as the floor, so shrinking it never widens it.
  const min = meta?.minWidth ?? Math.min(DEFAULT_MIN_COLUMN_WIDTH, meta?.width ?? DEFAULT_MIN_COLUMN_WIDTH, meta?.maxWidth ?? DEFAULT_MIN_COLUMN_WIDTH);
  // A `maxWidth` below the effective min would invert the range; the min wins.
  const max = Math.max(min, meta?.maxWidth ?? Number.POSITIVE_INFINITY);
  return [min, max];
};

/** Elements a measuring clone must not load; replaced by same-width stand-ins. */
const PROBE_REPLACED = 'iframe, video, audio, object, embed';

/** Inline sizing a measuring clone must drop (sticky offsets, resolved widths). */
const PROBE_CLEARED_STYLES = ['width', 'min-width', 'max-width', 'position', 'left', 'right', 'inset-inline-start', 'inset-inline-end'];

/**
 * The width a column's content wants on one line: the `max-content` width of
 * its header cell and its rendered body cells. They are cloned into a hidden,
 * auto-layout copy of the table (same element and classes, inside the same
 * container), one cell per row, so the size / density / font rules that target
 * the table still apply and the copy's only column is as wide as its widest
 * cell. `0` when nothing can be measured (no header cell, or a non-layout
 * environment).
 */
export const measureColumnContentWidth = (headerCell: HTMLElement | undefined): number => {
  const headerRow = headerCell?.parentElement as HTMLTableRowElement | null | undefined;
  const tableElement = headerCell?.closest('table');
  const host = tableElement?.parentElement;
  if (!headerCell || !headerRow || !tableElement || !host) return 0;
  const index = (headerCell as HTMLTableCellElement).cellIndex;
  const bodyCells: HTMLElement[] = [];
  for (const body of Array.from(tableElement.tBodies)) {
    for (const row of Array.from(body.rows)) {
      // Skip rows that don't line up with the header (detail panels, empty / loading rows).
      const cell = row.cells.length === headerRow.cells.length ? row.cells[index] : undefined;
      if (cell) bodyCells.push(cell);
    }
  }
  const probe = tableElement.cloneNode(false) as HTMLTableElement;
  probe.removeAttribute('id');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = 'position:absolute;top:0;left:0;visibility:hidden;pointer-events:none;width:max-content;min-width:0;max-width:none;';
  probe.style.setProperty('table-layout', 'auto', 'important');
  const clones: HTMLElement[] = [];
  const addSection = (tag: 'thead' | 'tbody', cells: HTMLElement[]) => {
    const section = document.createElement(tag);
    for (const cell of cells) {
      const clone = cell.cloneNode(true) as HTMLElement;
      clone.setAttribute('data-measure', '');
      for (const property of PROBE_CLEARED_STYLES) clone.style.removeProperty(property);
      // Connecting a copy must not touch the real content: a named radio would
      // join (and uncheck) the live group, and embedded documents / media would
      // load. Stand-ins of the same width keep the measurement.
      for (const input of Array.from(clone.querySelectorAll('input, select, textarea'))) input.removeAttribute('name');
      const originals = cell.querySelectorAll(PROBE_REPLACED);
      clone.querySelectorAll(PROBE_REPLACED).forEach((element, position) => {
        const standIn = document.createElement('span');
        standIn.style.cssText = `display:inline-block;width:${originals[position]?.getBoundingClientRect().width ?? 0}px;`;
        element.replaceWith(standIn);
      });
      const row = document.createElement('tr');
      row.appendChild(clone);
      section.appendChild(row);
      clones.push(clone);
    }
    probe.appendChild(section);
  };
  addSection('thead', [headerCell]);
  addSection('tbody', bodyCells);
  host.appendChild(probe);
  let width = 0;
  for (const clone of clones) width = Math.max(width, clone.getBoundingClientRect().width);
  probe.remove();
  return Math.ceil(width);
};

/**
 * Clamp a resized width into the column's bounds and round it to whole px.
 * `from` is the width the resize starts at: a column already narrower than its
 * min (the browser drew it so before the first resize) may stay that narrow,
 * so shrinking it never widens it.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const clampColumnWidth = (column: Column<any, unknown>, width: number, from = Number.POSITIVE_INFINITY): number => {
  const [min, max] = getColumnResizeBounds(column);
  return Math.round(Math.min(max, Math.max(Math.min(min, from), width)));
};

export interface ResolvedGrowth {
  width: number;
  donors?: ColumnSizingState;
}

/**
 * Grow `startWidth` toward `desired` within `plan`, in two passes over the
 * same order (the absorber, then each donor, nearest first): first down to
 * each column's content width (`spare`), then down to its min width
 * (`extra`). Shrinking is never limited.
 */
export const resolveGrowth = (startWidth: number, desired: number, plan: TableGrowPlan): ResolvedGrowth => {
  if (desired <= startWidth) return { width: desired };
  const budget = plan.donors.reduce((sum, donor) => sum + donor.spare + donor.extra, plan.absorberSpare + plan.absorberExtra);
  const width = Math.min(desired, startWidth + budget);
  let remaining = width - startWidth;
  const take = (amount: number) => {
    const taken = Math.min(amount, remaining);
    remaining -= taken;
    return taken;
  };
  // Two passes in the same order: first down to each column's content width,
  // then (only if that is not enough) on down to its min width.
  const taken = new Map<string, number>();
  for (const pass of ['spare', 'extra'] as const) {
    take(pass === 'spare' ? plan.absorberSpare : plan.absorberExtra);
    for (const donor of plan.donors) {
      const amount = take(donor[pass]);
      if (amount > 0) taken.set(donor.id, (taken.get(donor.id) ?? 0) + amount);
    }
  }
  if (taken.size === 0) return { width };
  const donors: ColumnSizingState = {};
  for (const donor of plan.donors) {
    const amount = taken.get(donor.id);
    if (amount != null) donors[donor.id] = donor.width - amount;
  }
  return { width, donors };
};

/** A column's width in a resize draft: the dragged one, a donor, or its base (`undefined` for the absorber). */
export const getDraftWidth = (draft: TableResizeDraft, columnId: string): number | undefined =>
  columnId === draft.columnId ? draft.width : (draft.donors?.[columnId] ?? draft.base[columnId]);

/**
 * The room the data columns share: the table viewport's inner width less the
 * utility (selection / expand) columns. `0` when it cannot be measured.
 */
export const getColumnRoom = (headerCell: HTMLElement | undefined, utilityColumns: number): number => {
  const containerWidth = headerCell?.closest('table')?.parentElement?.clientWidth ?? 0;
  return containerWidth > 0 ? containerWidth - utilityColumns * UTILITY_COLUMN_WIDTH : 0;
};
