import { createSafeContext } from '../../hooks';

import type { Orientation } from '@turkish-technology/spar';

import type { SplitterLabels, SplitterType } from './types';

export interface SplitterOwnContextValue {
  orientation: Orientation;
  type: SplitterType;
  labels: SplitterLabels;
}

export const [SplitterProvider, useSplitterOwnContext] = createSafeContext<SplitterOwnContextValue>('SplitterProvider');
