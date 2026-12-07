import { createSafeContext } from '../../hooks';

import type { TreeViewSize } from './types';

export interface TreeViewOwnContextValue {
  size: TreeViewSize;
}

export const [TreeViewProvider, useTreeViewOwnContext] = createSafeContext<TreeViewOwnContextValue>('TreeViewProvider');
