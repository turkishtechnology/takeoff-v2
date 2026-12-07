import { createContext, useContext } from 'react';
import type { TreeContextValue, TreeItemContextValue } from '../types';

/**
 * Context shared by the Tree parts
 */
export const TreeContext = createContext<TreeContextValue | null>(null);

/**
 * Hook to access the Tree context
 */
export const useTreeContext = () => {
  const context = useContext(TreeContext);
  if (!context) {
    throw new Error('Tree components must be used within a Tree');
  }
  return context;
};

/**
 * Context shared by the parts of one Tree item
 */
export const TreeItemContext = createContext<TreeItemContextValue | null>(null);

/**
 * Hook to access the enclosing Tree item. Returns `null` at the root level.
 */
export const useOptionalTreeItemContext = () => useContext(TreeItemContext);

/**
 * Hook to access the Tree item context
 */
export const useTreeItemContext = () => {
  const context = useContext(TreeItemContext);
  if (!context) {
    throw new Error('Tree item parts must be used within a TreeItem');
  }
  return context;
};
