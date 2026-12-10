import { useEffect, useRef, type ElementType, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { toLtrArrowKey } from '@/utils';
import { useMergedRef } from '@/hooks';
import { useMegaMenuContext, useMegaMenuItemContext } from './hooks';
import { NAV_ATTRIBUTE } from './focus';
import type { MegaMenuTriggerProps } from './types';

/** A click this soon after a hover open keeps the panel open instead of toggling it shut. */
const HOVER_CLICK_GRACE = 500;

/**
 * Button that opens and closes its item's panel. Sets `aria-expanded`, and
 * `aria-controls` pointing at the item's `MegaMenuContent` while one is
 * mounted. Click, Enter and Space toggle; the arrow key toward the panel
 * (ArrowDown in a horizontal menu, ArrowRight in a vertical one) opens it and
 * moves focus to its first focusable element. With `openOn="hover"` a mouse
 * pointer resting on it opens it too. Consumer handlers run first;
 * `preventDefault()` there skips the trigger's own handling.
 */
export const MegaMenuTrigger = <T extends ElementType = 'button'>({ as, onClick, onKeyDown, onPointerEnter, onPointerLeave, children, ref, ...props }: MegaMenuTriggerProps<T>) => {
  const Component = as || 'button';
  const { setValue, openOn, orientation, scheduleOpen, cancelOpen, hoverOpenedAt, triggers, focusOnOpen } = useMegaMenuContext();
  const { value, isOpen, disabled, triggerId, contentId, hasContent } = useMegaMenuItemContext();

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const mergedRef = useMergedRef(triggerRef, ref);

  useEffect(() => {
    const registry = triggers.current;
    const element = triggerRef.current;
    if (!element) {
      return undefined;
    }
    registry.set(value, element);
    return () => {
      if (registry.get(value) === element) {
        registry.delete(value);
      }
    };
  }, [triggers, value]);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) {
      return;
    }
    cancelOpen();
    if (isOpen && openOn === 'hover' && Date.now() - hoverOpenedAt.current < HOVER_CLICK_GRACE) {
      return;
    }
    setValue(isOpen ? '' : value);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    const openKey = orientation === 'horizontal' ? 'ArrowDown' : 'ArrowRight';
    // A vertical menu opens its panel toward the inline end: ArrowLeft in RTL.
    if (event.defaultPrevented || disabled || toLtrArrowKey(event.key, event.currentTarget) !== openKey || !hasContent) {
      return;
    }
    event.preventDefault();
    focusOnOpen.current = value;
    setValue(value);
  };

  const handlePointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerEnter?.(event);
    if (event.defaultPrevented || disabled || openOn !== 'hover' || event.pointerType !== 'mouse' || isOpen) {
      return;
    }
    scheduleOpen(value);
  };

  const handlePointerLeave = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerLeave?.(event);
    if (!isOpen) {
      cancelOpen();
    }
  };

  const isButton = Component === 'button';

  return (
    <Component
      {...(isButton && { type: 'button' })}
      id={triggerId}
      {...props}
      ref={mergedRef}
      disabled={isButton ? disabled : undefined}
      aria-disabled={!isButton && disabled ? true : undefined}
      aria-expanded={isOpen}
      aria-controls={hasContent ? contentId : undefined}
      data-state={isOpen ? 'open' : 'closed'}
      data-disabled={disabled ? '' : undefined}
      {...{ [NAV_ATTRIBUTE]: '' }}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      {typeof children === 'function' ? children({ isOpen }) : children}
    </Component>
  );
};

MegaMenuTrigger.displayName = 'MegaMenuTrigger';
