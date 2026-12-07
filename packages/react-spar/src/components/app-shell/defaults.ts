import type { AppShellLabels, AppShellLayout } from './types';

export const DEFAULT_LAYOUT: AppShellLayout = 'header';

// Below this viewport width the sidebar leaves the grid for a drawer
// (primitives/shared/breakpoint.json › md is 905px). Kept in step with
// `$drawer-below` in `_app-shell.scss`.
export const NARROW_QUERY = '(max-width: 904.98px)';

// Every user-facing string AppShell renders, visible or for assistive technology.
export const DEFAULT_LABELS: AppShellLabels = {
  skipToContent: 'Skip to main content',
  navigation: 'Navigation',
  openNavigation: 'Open navigation',
};
