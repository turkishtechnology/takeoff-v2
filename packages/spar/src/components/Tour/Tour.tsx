import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useItemRegistry } from '@/hooks';
import { TourContext } from './hooks';
import type { TourCloseReason, TourContextValue, TourProps } from './types';

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * Root of a guided tour (onboarding). Owns the open state and the active
 * step, counts the registered `TourStep`s and restores focus to the element
 * that was focused before the tour opened once it closes.
 *
 * Renders no DOM. Place `TourOverlay` and one `TourStep` per step inside it.
 */
export const Tour = ({
  id: providedId,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  active: controlledActive,
  defaultActive = 0,
  onActiveChange,
  onFinish,
  modal = true,
  keyboardNavigation = true,
  closeOnEscape = true,
  children,
}: TourProps) => {
  const generatedId = useId();
  const baseId = providedId ?? generatedId;

  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpenControlled = controlledOpen !== undefined;
  const isOpen = isOpenControlled ? controlledOpen : uncontrolledOpen;

  const [uncontrolledActive, setUncontrolledActive] = useState(defaultActive);
  const isActiveControlled = controlledActive !== undefined;
  const rawActive = isActiveControlled ? controlledActive : uncontrolledActive;

  const { registerItem, unregisterItem, getItemIndex, count } = useItemRegistry();
  const active = count > 0 ? clamp(rawActive, 0, count - 1) : rawActive;

  const [activeTarget, setActiveTarget] = useState<Element | null>(null);

  // Callbacks read through refs so the actions below stay stable.
  const latest = useRef({ onOpenChange, onActiveChange, onFinish, active, count, isOpen });
  latest.current = { onOpenChange, onActiveChange, onFinish, active, count, isOpen };

  const setActive = useCallback(
    (index: number) => {
      if (index === latest.current.active) return;
      if (!isActiveControlled) setUncontrolledActive(index);
      latest.current.onActiveChange?.(index);
    },
    [isActiveControlled],
  );

  const setOpen = useCallback(
    (next: boolean, reason?: TourCloseReason) => {
      if (next === latest.current.isOpen) return;
      if (!isOpenControlled) setUncontrolledOpen(next);
      latest.current.onOpenChange?.(next, next ? undefined : reason);
    },
    [isOpenControlled],
  );

  const close = useCallback((reason: TourCloseReason = 'programmatic') => setOpen(false, reason), [setOpen]);
  const open = useCallback(() => setOpen(true), [setOpen]);

  const next = useCallback(() => {
    const { active: current, count: total } = latest.current;
    if (current >= total - 1) {
      latest.current.onFinish?.();
      setOpen(false, 'finish');
      return;
    }
    setActive(current + 1);
  }, [setActive, setOpen]);

  const prev = useCallback(() => {
    const { active: current } = latest.current;
    if (current > 0) setActive(current - 1);
  }, [setActive]);

  const goTo = useCallback(
    (index: number) => {
      const { count: total } = latest.current;
      setActive(total > 0 ? clamp(index, 0, total - 1) : Math.max(0, index));
    },
    [setActive],
  );

  // Every (re)opening of an uncontrolled tour starts again from `defaultActive`.
  const wasOpenRef = useRef(isOpen);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const wasOpen = wasOpenRef.current;
    wasOpenRef.current = isOpen;
    if (isOpen && !wasOpen && !isActiveControlled) {
      setUncontrolledActive(defaultActive);
    }
  }, [isOpen, isActiveControlled, defaultActive]);

  // Remember what had focus before the tour opened and give it back on close.
  useEffect(() => {
    if (isOpen) {
      if (!restoreFocusRef.current && typeof document !== 'undefined') {
        restoreFocusRef.current = document.activeElement as HTMLElement | null;
      }
      return;
    }
    const element = restoreFocusRef.current;
    restoreFocusRef.current = null;
    if (element && element.isConnected && element !== document.body) {
      element.focus({ preventScroll: true });
    }
  }, [isOpen]);

  const contextValue = useMemo<TourContextValue>(
    () => ({
      isOpen,
      active,
      count,
      modal,
      keyboardNavigation,
      closeOnEscape,
      baseId,
      next,
      prev,
      goTo,
      open,
      close,
      activeTarget: isOpen ? activeTarget : null,
      setActiveTarget,
      registerStep: registerItem,
      unregisterStep: unregisterItem,
      getStepIndex: getItemIndex,
    }),
    [isOpen, active, count, modal, keyboardNavigation, closeOnEscape, baseId, next, prev, goTo, open, close, activeTarget, registerItem, unregisterItem, getItemIndex],
  );

  return <TourContext.Provider value={contextValue}>{children}</TourContext.Provider>;
};

Tour.displayName = 'Tour';
