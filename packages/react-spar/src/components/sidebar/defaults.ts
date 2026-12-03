import type { SidebarBandType, SidebarLabels, SidebarSize } from './types';

export const DEFAULT_SIZE: SidebarSize = 'base';
export const DEFAULT_BAND_TYPE: SidebarBandType = 'basic';

// Every user-facing string Sidebar renders, visible or for assistive technology.
export const DEFAULT_LABELS: SidebarLabels = {
  landmark: 'Sidebar',
  collapse: 'Collapse sidebar',
  expand: 'Expand sidebar',
};
