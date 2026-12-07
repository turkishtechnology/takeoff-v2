import { createSafeContext } from '../../hooks';

import type { DescriptionOrientation } from './types';

export interface DescriptionContextValue {
  orientation: DescriptionOrientation;
  separator: string;
}

export const [DescriptionProvider, useDescriptionContext] = createSafeContext<DescriptionContextValue>('DescriptionProvider');

/** Boundary marker provided by each `Description.Item` to its label and value. */
export type DescriptionItemContextValue = Record<string, never>;

export const [DescriptionItemProvider, useDescriptionItemContext] = createSafeContext<DescriptionItemContextValue>('Description.Item');
