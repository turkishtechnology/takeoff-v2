import { createComponentBase } from '../../core';

import type { AppShellHeaderProps, AppShellMainProps, AppShellProps, AppShellSidebarProps, AppShellSidebarSlot, AppShellSidebarTriggerProps, AppShellSlot } from './types';

// @archetype react-enhancement — page grid with no Spar counterpart. It owns
// the sidebar drawer's open state (handed to a Takeoff `Drawer`, whose Spar
// Dialog owns focus, Escape and scroll lock), the narrow-viewport subscription
// and the header height measurement. `skipLink` is its internal skip link.
export const AppShellBase = createComponentBase<AppShellProps, AppShellSlot>({
  name: 'AppShell',
  slots: ['root', 'skipLink'] as const,
  classes: { root: 'tk-app-shell', skipLink: 'tk-app-shell-skip-link' },
});

// @archetype react-enhancement — the sticky header area; measures its height
// for the sidebar offset.
export const AppShellHeaderBase = createComponentBase<AppShellHeaderProps, 'root'>({
  name: 'AppShellHeader',
  slots: ['root'] as const,
  classes: { root: 'tk-app-shell-header' },
});

// @archetype react-enhancement — the sticky sidebar area. On narrow screens it
// moves its children into a Takeoff `Drawer` (`overlay` / `drawer` slots).
export const AppShellSidebarBase = createComponentBase<AppShellSidebarProps, AppShellSidebarSlot>({
  name: 'AppShellSidebar',
  slots: ['root', 'overlay', 'drawer'] as const,
  classes: { root: 'tk-app-shell-sidebar', overlay: 'tk-app-shell-overlay', drawer: 'tk-app-shell-drawer' },
});

// @archetype react-enhancement — the `<main>` landmark and skip-link target.
export const AppShellMainBase = createComponentBase<AppShellMainProps, 'root'>({
  name: 'AppShellMain',
  slots: ['root'] as const,
  classes: { root: 'tk-app-shell-main' },
});

// @archetype inherited — wraps SparDialogTrigger (aria-expanded,
// aria-controls, toggling the drawer).
export const AppShellSidebarTriggerBase = createComponentBase<AppShellSidebarTriggerProps, 'root'>({
  name: 'AppShellSidebarTrigger',
  slots: ['root'] as const,
  classes: { root: 'tk-app-shell-sidebar-trigger' },
});
