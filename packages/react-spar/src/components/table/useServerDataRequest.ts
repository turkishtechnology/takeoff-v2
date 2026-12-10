import { useEffect, useMemo, useRef } from 'react';
import type { ColumnFiltersState, PaginationState, SortingState } from '@tanstack/react-table';

import type { TableProps } from './types';

interface UseServerDataRequestOptions<TData> {
  manual: boolean;
  onDataRequest: TableProps<TData>['onDataRequest'];
  paginationValue: PaginationState;
  sorting: SortingState;
  columnFilters: ColumnFiltersState;
}

/** Server (`manual`) mode: emits the bundled `onDataRequest` whenever pagination, sorting or filters change by value. */
export const useServerDataRequest = <TData>({ manual, onDataRequest, paginationValue, sorting, columnFilters }: UseServerDataRequestOptions<TData>) => {
  // Hold the latest `onDataRequest` in a ref so the request effect can key only
  // on the actual state slices. The RFC's canonical server example passes an
  // inline arrow (§3.3); keeping the callback in the effect deps would re-fire
  // on every parent render and self-sustain a refetch loop.
  const onDataRequestRef = useRef(onDataRequest);
  onDataRequestRef.current = onDataRequest;

  // Key the request effect on a serialized snapshot of the slices, not their
  // reference identity. `paginationValue` keeps a stable identity, but a
  // *controlled* `sorting`/`filtering` consumer that passes a fresh array each
  // render (the common case) would otherwise hand the effect a new dependency
  // every render and self-sustain an infinite refetch loop. Serializing makes
  // the effect fire once per real *value* change, no stable-reference
  // requirement pushed onto the consumer.
  const dataRequestKey = useMemo(() => JSON.stringify({ pagination: paginationValue, sorting, filters: columnFilters }), [paginationValue, sorting, columnFilters]);

  // Server mode: emit one bundled data request derived from the granular state
  // slices (RFC §3.3). Debounce is the consumer's call (RFC §7 Q2). Fires once
  // per real pagination/sorting/filter change, regardless of callback identity.
  // `dataRequestKey` encodes the slice values; the slices themselves are read
  // fresh inside but intentionally excluded from deps to avoid reference churn.
  useEffect(() => {
    if (!manual) return;
    onDataRequestRef.current?.({ pagination: paginationValue, sorting, filters: columnFilters });
  }, [manual, dataRequestKey]);
};
