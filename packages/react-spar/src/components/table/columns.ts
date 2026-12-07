import { isValidElement, type ReactNode } from 'react';
import type { CellContext, ColumnDef, FilterFn, Table as TanStackTable } from '@tanstack/react-table';

import { isDevelopment } from '../../utils';

import type { TableColumnDef, TableColumnFilter, TableColumnFilterType } from './types';

/** Synthetic keys for the manually-rendered leading utility cells. */
export const SELECTION_COLUMN_KEY = '__tk_selection__';
export const EXPAND_COLUMN_KEY = '__tk_expand__';

/**
 * Coerce a bare accessor value into something React can render. Primitives and
 * elements pass through; a plain object/array (e.g. an accessor that returns
 * `{ first, last }` with no `cell` render-prop) would otherwise reach the DOM as
 * the useless `[object Object]` (TanStack's default cell `.toString()`s it). We
 * stringify it as a last-resort fallback and warn in dev so the missing `cell`
 * is obvious.
 */
const toRenderableValue = (value: unknown, columnId: string): ReactNode => {
  if (value == null || typeof value !== 'object' || isValidElement(value)) return value as ReactNode;

  if (isDevelopment()) {
    // eslint-disable-next-line no-console
    console.error(
      `[Table] Column "${columnId}" resolved to a non-renderable object value. ` +
        'Provide a `cell` render-prop (or an accessor that returns a primitive/element) — ' +
        'falling back to JSON.stringify.',
    );
  }

  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

/**
 * Default cell renderer for a column without a consumer `cell`. Overrides
 * TanStack's built-in default (which blindly `.toString()`s the value) so an
 * object/array accessor value degrades to JSON instead of `[object Object]`.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const defaultCell = (ctx: CellContext<any, unknown>): ReactNode => toRenderableValue(ctx.getValue(), ctx.column.id);

/** A filter value that should not narrow anything (clears the filter). */
export const isEmptyFilterValue = (value: unknown): boolean => value == null || value === '' || (Array.isArray(value) && value.length === 0);

// ── Filter matching predicates ───────────────────────────────────────────────

/** Case-insensitive substring (the `text` preset, and the string-shape default). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const substringFilterFn: FilterFn<any> = (row, columnId, filterValue) => {
  if (isEmptyFilterValue(filterValue)) return true;
  return String(row.getValue(columnId)).toLowerCase().includes(String(filterValue).toLowerCase());
};
substringFilterFn.autoRemove = isEmptyFilterValue;

/** Strict (stringified) equality (the single-choice `select`/`radio` presets). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const equalsFilterFn: FilterFn<any> = (row, columnId, filterValue) => {
  if (isEmptyFilterValue(filterValue)) return true;
  return String(row.getValue(columnId)) === String(filterValue);
};
equalsFilterFn.autoRemove = isEmptyFilterValue;

/** Membership of the selected set (the multi-choice `multi-select`/`checkbox` presets). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const membershipFilterFn: FilterFn<any> = (row, columnId, filterValue) => {
  if (!Array.isArray(filterValue) || filterValue.length === 0) return true;
  return filterValue.map(String).includes(String(row.getValue(columnId)));
};
membershipFilterFn.autoRemove = value => !Array.isArray(value) || value.length === 0;

/** The matching fn each preset uses (consumers can still override via `filter.filterFn`). */
const PRESET_FILTER_FN: Record<TableColumnFilterType, FilterFn<unknown>> = {
  'text': substringFilterFn,
  'select': equalsFilterFn,
  'radio': equalsFilterFn,
  'multi-select': membershipFilterFn,
  'checkbox': membershipFilterFn,
};

/**
 * Shape-detecting default `filterFn` for a **custom `render`** filter that did
 * not supply its own. Matches on the *value shape* the control writes:
 * `string` → substring, `array` → membership, else strict equality.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const defaultFilterFn: FilterFn<any> = (row, columnId, filterValue) => {
  if (isEmptyFilterValue(filterValue)) return true;
  const cell = row.getValue(columnId);

  if (typeof filterValue === 'string') return String(cell).toLowerCase().includes(filterValue.toLowerCase());
  if (Array.isArray(filterValue)) return filterValue.map(String).includes(String(cell));
  return String(cell) === String(filterValue);
};
defaultFilterFn.autoRemove = isEmptyFilterValue;

/**
 * Normalize the two-tier `filter` config to a single object shape the renderer
 * can consume uniformly: a bare preset string (`'text'`) becomes `{ type }`.
 * An object passes through. Returns `undefined` when no filter is configured.
 */
export const normalizeColumnFilter = <TData>(filter: TableColumnFilterType | TableColumnFilter<TData> | undefined): TableColumnFilter<TData> | undefined => {
  if (filter == null) return undefined;
  return typeof filter === 'string' ? { type: filter } : filter;
};

/** Resolve the matching fn for a normalized filter: explicit > preset > shape-default. */
const resolveFilterFn = <TData>(filter: TableColumnFilter<TData>): FilterFn<unknown> => {
  if (filter.filterFn) return filter.filterFn as FilterFn<unknown>;
  if (filter.render == null && filter.type) return PRESET_FILTER_FN[filter.type];
  return defaultFilterFn;
};

/**
 * Adapt v2-owned {@link TableColumnDef}s into TanStack `ColumnDef`s: thread the
 * accessor (key / dot-path / fn), wire opt-in sorting + filtering, and stash the
 * v2 cell-container knobs (`align`/`sticky`/`width`/`className`) onto
 * `columnDef.meta` for the renderer (RFC §3.2).
 */
export const toTanStackColumns = <TData>(columns: TableColumnDef<TData>[]): ColumnDef<TData>[] =>
  columns.map(col => {
    const { id, header, accessor, cell, sortable, filter, sticky, width, resizable, minWidth, maxWidth, align, meta } = col;

    // Collapse the two-tier filter (string preset | object) to one object shape
    // so the renderer + filterFn resolution never branch on the input form.
    const normalizedFilter = normalizeColumnFilter(filter);

    // Build loosely then cast once: TanStack's `ColumnDef` is a 4-way union
    // (accessorKey vs accessorFn vs display vs group) that resists conditional
    // field assignment. The shape is correct by construction.
    const def: Record<string, unknown> = {
      id,
      header,
      enableSorting: sortable ?? false,
      enableColumnFilter: normalizedFilter != null,
      // Per-column gate; TanStack ANDs it with the table-level `enableColumnResizing`.
      enableResizing: resizable ?? true,
      meta: {
        align,
        sticky,
        width,
        minWidth,
        maxWidth,
        className: meta?.className,
        headerClassName: meta?.headerClassName,
        headerAlign: meta?.headerAlign,
        filter: normalizedFilter,
      },
    };

    // Always set an explicit cell: the consumer's, or our object-safe default.
    // Otherwise TanStack merges its own default cell (a bare `.toString()`),
    // which renders object values as `[object Object]`.
    def.cell = cell ?? defaultCell;
    if (width != null) def.size = width;
    // Only forward explicit bounds: TanStack clamps `getSize()` by them, and
    // defaulting `minSize` here would widen a narrow declared `width` on tables
    // that never resize.
    if (minWidth != null) def.minSize = minWidth;
    // TanStack applies `maxSize` last; keep it from undercutting `minWidth` so
    // the rendered width matches the min-wins range a resize is clamped to.
    if (maxWidth != null) def.maxSize = minWidth != null ? Math.max(minWidth, maxWidth) : maxWidth;

    if (typeof accessor === 'function') {
      def.accessorFn = accessor;
    } else if (accessor != null) {
      def.accessorKey = accessor;
    }

    if (normalizedFilter) {
      def.filterFn = resolveFilterFn(normalizedFilter);
    }

    return def as unknown as ColumnDef<TData>;
  });

/**
 * Project the table's current rows to plain value records keyed by column id —
 * the data-only export surface (RFC §5). Formatting and file generation are the
 * consumer's job; Table ships no export engine. Reach it via the `tableRef`
 * instance: `getExportRows(tableRef.current)`.
 *
 * **Scope depends on mode.** In **client** mode this is every filtered + sorted
 * row *across all pages* (pre-pagination), since Table holds the full dataset.
 * In **server (`manual`)** mode Table only ever holds the current page, so the
 * export is limited to the rows currently loaded — fetch the full result set
 * yourself if you need to export beyond the visible page.
 */
export const getExportRows = <TData>(table: TanStackTable<TData> | null | undefined): Record<string, unknown>[] => {
  if (!table) return [];
  const columns = table.getAllLeafColumns();
  return table.getSortedRowModel().rows.map(row => {
    const record: Record<string, unknown> = {};
    for (const column of columns) {
      if (column.accessorFn || (column.columnDef as { accessorKey?: unknown }).accessorKey != null) {
        record[column.id] = row.getValue(column.id);
      }
    }
    return record;
  });
};
