import { createSafeContext } from '../../hooks';

import type { SidebarLabels } from './types';

export interface SidebarOwnContextValue {
  labels: SidebarLabels;
}

export const [SidebarProvider, useSidebarOwnContext] = createSafeContext<SidebarOwnContextValue>('SidebarProvider');
