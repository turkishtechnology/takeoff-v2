import { createContext, useContext } from 'react';
import type { SidebarContextValue, SidebarGroupContextValue } from '../types';

/**
 * Context for sidebar component communication
 */
export const SidebarContext = createContext<SidebarContextValue | null>(null);

/**
 * Hook to read the sidebar's collapsed state (and change it) from inside a
 * `Sidebar`.
 */
export const useSidebarContext = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error('Sidebar components must be used within a Sidebar');
  }
  return context;
};

/**
 * @internal
 */
export const SidebarGroupContext = createContext<SidebarGroupContextValue | null>(null);

/**
 * @internal
 */
export const useSidebarGroupContext = () => {
  const context = useContext(SidebarGroupContext);
  if (!context) {
    throw new Error('SidebarGroupLabel must be used within a SidebarGroup');
  }
  return context;
};
