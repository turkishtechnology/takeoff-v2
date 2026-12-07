import { createSafeContext } from '../../hooks';

import type { MegaMenuSize } from './types';

export interface MegaMenuOwnContextValue {
  size: MegaMenuSize;
}

export const [MegaMenuProvider, useMegaMenuOwnContext] = createSafeContext<MegaMenuOwnContextValue>('MegaMenuProvider');
