import { createSafeContext } from '../../hooks';

import type { HeaderSize } from './types';

export interface HeaderOwnContextValue {
  size: HeaderSize;
}

export const [HeaderProvider, useHeaderOwnContext] = createSafeContext<HeaderOwnContextValue>('HeaderProvider');
