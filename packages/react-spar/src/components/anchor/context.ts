import { createSafeContext } from '../../hooks';

export interface AnchorOwnContextValue {
  /** Nesting level of the list a part renders in: `0` at the root list. */
  depth: number;
}

export const [AnchorProvider, useAnchorOwnContext] = createSafeContext<AnchorOwnContextValue>('AnchorProvider');
