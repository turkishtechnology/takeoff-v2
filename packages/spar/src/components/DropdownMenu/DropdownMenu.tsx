import { useRef } from 'react';
import type { DropdownMenuProps } from './types';
import { DropdownMenuContext, useMenuRoot } from './hooks';

/**
 * Root component that manages dropdown menu state and provides context to child components.
 * Supports controlled/uncontrolled open state, modal/non-modal modes, and full keyboard navigation.
 */
export const DropdownMenu = ({ children, ...props }: DropdownMenuProps) => {
  const triggerRef = useRef<HTMLElement | null>(null);
  const contextValue = useMenuRoot({ ...props, triggerRef, returnFocusRef: triggerRef });

  return <DropdownMenuContext.Provider value={contextValue}>{children}</DropdownMenuContext.Provider>;
};

DropdownMenu.displayName = 'DropdownMenu';
