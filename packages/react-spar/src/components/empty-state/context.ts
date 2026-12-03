import { createSafeContext } from '../../hooks';

import type { EmptyStateSize, EmptyStateType } from './types';

export interface EmptyStateContextValue {
  type: EmptyStateType;
  size: EmptyStateSize;
}

export const [EmptyStateProvider, useEmptyStateContext] = createSafeContext<EmptyStateContextValue>('EmptyStateProvider');
