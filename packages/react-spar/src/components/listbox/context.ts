import { createSafeContext } from '../../hooks';

import type { ListboxLabels } from './types';

export interface ListboxOwnContextValue {
  labels: ListboxLabels;
}

export const [ListboxProvider, useListboxOwnContext] = createSafeContext<ListboxOwnContextValue>('ListboxProvider');
