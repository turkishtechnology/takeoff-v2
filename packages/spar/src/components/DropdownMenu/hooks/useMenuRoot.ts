import { useCallback, useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react';
import { useControlledState } from '@/hooks';
import type { DropdownMenuAnchor, DropdownMenuContextValue, DropdownMenuFocusStrategy, DropdownMenuProps } from '../types';

export interface UseMenuRootOptions extends Omit<DropdownMenuProps, 'children'> {
  /** Ref the trigger part fills; DropdownMenuContent positions against it when there is no anchor. */
  triggerRef: RefObject<HTMLElement | null>;
  /** Where focus goes when the menu closes (unless the close asked not to move focus). */
  returnFocusRef: RefObject<HTMLElement | null>;
  /** Positioning reference replacing the trigger, see `DropdownMenuContextValue.anchor`. */
  anchor?: DropdownMenuAnchor | null;
}

/**
 * Open state, ids, focus strategy and focus return shared by the menu roots (DropdownMenu,
 * ContextMenu). Returns the value both provide as `DropdownMenuContext`, so the content and item
 * parts run unchanged under either.
 * @internal
 */
export const useMenuRoot = ({
  id: providedId,
  open,
  defaultOpen = false,
  onOpenChange,
  modal = true,
  disabled = false,
  closeOnSelect = true,
  triggerRef,
  returnFocusRef,
  anchor = null,
}: UseMenuRootOptions): DropdownMenuContextValue => {
  const [isOpen = false, setIsOpen] = useControlledState(open, defaultOpen, onOpenChange);
  const arrowRef = useRef<Element | null>(null);
  const generatedId = useId();
  const baseId = providedId ?? generatedId;
  const triggerId = `${baseId}-trigger`;
  const contentId = `${baseId}-content`;
  const [focusStrategy, setFocusStrategy] = useState<DropdownMenuFocusStrategy>('none');
  const restoreFocusRef = useRef(true);
  const previousOpenRef = useRef(isOpen);

  const closeMenu = useCallback(
    (options?: { focusTrigger?: boolean }) => {
      restoreFocusRef.current = options?.focusTrigger !== false;
      setIsOpen(false);
    },
    [setIsOpen],
  );

  useEffect(() => {
    if (!previousOpenRef.current && isOpen) {
      restoreFocusRef.current = true;
    }

    if (previousOpenRef.current && !isOpen && restoreFocusRef.current) {
      const target = returnFocusRef.current;
      if (target?.isConnected) target.focus({ preventScroll: true });
    }

    previousOpenRef.current = isOpen;
  }, [isOpen, returnFocusRef]);

  return useMemo<DropdownMenuContextValue>(
    () => ({
      open: isOpen,
      onOpenChange: setIsOpen,
      triggerId,
      contentId,
      modal,
      disabled,
      closeOnSelect,
      focusStrategy,
      setFocusStrategy,
      triggerRef,
      arrowRef,
      closeMenu,
      anchor,
    }),
    [isOpen, setIsOpen, triggerId, contentId, modal, disabled, closeOnSelect, focusStrategy, triggerRef, closeMenu, anchor],
  );
};
