import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DropdownMenuContext, useMenuRoot } from '../DropdownMenu/hooks';
import type { DropdownMenuAnchor, DropdownMenuFocusStrategy } from '../DropdownMenu/types';
import { ContextMenuContext } from './hooks';
import type { ContextMenuContextValue, ContextMenuProps } from './types';

/**
 * Root of a context menu. Shares DropdownMenu's menu model: it provides `DropdownMenuContext`, so
 * the content and item parts (keyboard, typeahead, dismissal, modal focus) run unchanged. What it
 * adds is opening at a point from a `ContextMenuTrigger` and returning focus, on close, to the
 * element that had it before opening.
 */
export const ContextMenu = ({ children, ...props }: ContextMenuProps) => {
  // The trigger area is deliberately not the menu's trigger: a press inside it while the menu is
  // open is an outside press, so the menu closes (and a right-click reopens it at the new point).
  const triggerRef = useRef<HTMLElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [point, setPoint] = useState<DropdownMenuAnchor | null>(null);
  const [area, setArea] = useState<HTMLElement | null>(null);

  const menu = useMenuRoot({ ...props, triggerRef, returnFocusRef, anchor: point ?? area });
  const { open, disabled, onOpenChange, setFocusStrategy } = menu;

  // A point belongs to one opening; a later `open` without a gesture anchors to the area.
  useEffect(() => {
    if (!open) setPoint(null);
  }, [open]);

  const openAt = useCallback(
    (anchor: DropdownMenuAnchor, focusStrategy: DropdownMenuFocusStrategy) => {
      if (disabled) return;
      if (!open) {
        const active = document.activeElement;
        returnFocusRef.current = active instanceof HTMLElement && active !== document.body ? active : null;
      }
      setPoint(anchor);
      setFocusStrategy(focusStrategy);
      onOpenChange(true);
    },
    [disabled, open, onOpenChange, setFocusStrategy],
  );

  const contextValue = useMemo<ContextMenuContextValue>(() => ({ openAt, setArea }), [openAt]);

  return (
    <DropdownMenuContext.Provider value={menu}>
      <ContextMenuContext.Provider value={contextValue}>{children}</ContextMenuContext.Provider>
    </DropdownMenuContext.Provider>
  );
};

ContextMenu.displayName = 'ContextMenu';
