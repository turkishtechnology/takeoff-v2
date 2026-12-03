import { createSafeContext } from '../../hooks';

import type { ContextMenuSize } from './types';

export interface ContextMenuOwnContextValue {
  size: ContextMenuSize;
}

export const [ContextMenuProvider, useContextMenuOwnContext] = createSafeContext<ContextMenuOwnContextValue>('ContextMenuProvider');
