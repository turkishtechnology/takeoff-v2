import { createSafeContext } from '../../hooks';

import type { AppShellLabels } from './types';

export interface AppShellContextValue {
  labels: AppShellLabels;
  /** Whether the viewport is below the drawer breakpoint. */
  narrow: boolean;
  setSidebarOpen: (open: boolean) => void;
  /** Generated id `AppShell.Main` takes unless it is given one. */
  defaultMainId: string;
  /** Reports the id `AppShell.Main` renders with, for the skip link. */
  setMainId: (id: string | undefined) => void;
  /** Reports the header area's height, for the sticky sidebar's offset. */
  setHeaderHeight: (height: number | undefined) => void;
}

export const [AppShellProvider, useAppShellContext] = createSafeContext<AppShellContextValue>('AppShellProvider');
