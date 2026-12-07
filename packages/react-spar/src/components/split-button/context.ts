import { createSafeContext } from '../../hooks';

import type { SplitButtonAppearance, SplitButtonSize, SplitButtonVariant } from './types';

export interface SplitButtonOwnContextValue {
  variant: SplitButtonVariant;
  appearance: SplitButtonAppearance;
  size: SplitButtonSize;
  disabled: boolean;
  triggerLabel: string;
}

export const [SplitButtonProvider, useSplitButtonOwnContext] = createSafeContext<SplitButtonOwnContextValue>('SplitButtonProvider');
