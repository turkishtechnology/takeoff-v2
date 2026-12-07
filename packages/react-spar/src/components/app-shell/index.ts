import { AppShell as AppShellRoot } from './AppShell';
import { AppShellHeader } from './AppShellHeader';
import { AppShellMain } from './AppShellMain';
import { AppShellSidebar } from './AppShellSidebar';
import { AppShellSidebarTrigger } from './AppShellSidebarTrigger';

const AppShell = Object.assign(AppShellRoot, {
  Header: AppShellHeader,
  Sidebar: AppShellSidebar,
  Main: AppShellMain,
  SidebarTrigger: AppShellSidebarTrigger,
});

export { AppShell };

export type { AppShellHeaderProps, AppShellLabels, AppShellLayout, AppShellMainProps, AppShellProps, AppShellSidebarProps, AppShellSidebarTriggerProps } from './types';
