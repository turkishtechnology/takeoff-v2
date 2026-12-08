import { useEffect } from 'react';
import type { Table as TanStackTable } from '@tanstack/react-table';

import type { TablePaginationConfig } from './types';

interface UsePaginationSyncOptions<TData> {
  table: TanStackTable<TData>;
  paginationControlled: boolean;
  paginationConfig: TablePaginationConfig | undefined;
}

/** Client mode: a changed `pageSize` / `pageIndex` prop drives the (uncontrolled) table. */
export const usePaginationSync = <TData>({ table, paginationControlled, paginationConfig }: UsePaginationSyncOptions<TData>) => {
  // Client mode: let a changed `pageSize` prop drive the (uncontrolled) table.
  // The equality guard prevents clobbering a size the user picked via the
  // built-in page-size Select on unrelated re-renders.
  useEffect(() => {
    if (paginationControlled || paginationConfig?.pageSize == null) return;
    if (table.getState().pagination.pageSize === paginationConfig.pageSize) return;
    table.setPageSize(paginationConfig.pageSize);
  }, [paginationControlled, paginationConfig?.pageSize, table]);

  // Client mode: same treatment for `pageIndex` — a changed prop jumps the
  // (uncontrolled) table to that page. Symmetric with `pageSize` above; the
  // equality guard keeps the consumer's own page navigation from being reset on
  // unrelated re-renders.
  useEffect(() => {
    if (paginationControlled || paginationConfig?.pageIndex == null) return;
    if (table.getState().pagination.pageIndex === paginationConfig.pageIndex) return;
    table.setPageIndex(paginationConfig.pageIndex);
  }, [paginationControlled, paginationConfig?.pageIndex, table]);
};
