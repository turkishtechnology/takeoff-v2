import { createSafeContext } from '../../hooks';

import type { PopconfirmVariant } from './types';

export interface PopconfirmContentOwnContextValue {
  variant: PopconfirmVariant;
}

export const [PopconfirmContentProvider, usePopconfirmContentOwnContext] = createSafeContext<PopconfirmContentOwnContextValue>('PopconfirmContentProvider');
