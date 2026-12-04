import { useCallback, useEffect, useId, useMemo, useRef, type ElementType, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { composeInsideHandlers, useControlledState, useInteractOutside, useMergedRef } from '@/hooks';
import { MegaMenuContext } from './hooks';
import type { MegaMenuContextValue, MegaMenuProps } from './types';

/**
 * Disclosure navigation menu (WAI-ARIA disclosure navigation pattern) whose
 * items open large panels. Owns which item is open (`value`), hover intent
 * timing, and the ways a panel closes: Escape inside the menu (focus returns
 * to the trigger), a press or focus move outside it, and the mouse leaving it
 * (`openOn="hover"`).
 *
 * Escape that closes a panel is `preventDefault`ed, so a surrounding `Header`
 * keeps its own navigation menu open. A consumer `onKeyDown` runs first;
 * `preventDefault()` there keeps the panel open.
 */
export const MegaMenu = <T extends ElementType = 'div'>({
  as,
  id: providedId,
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  openOn = 'hover',
  openDelay = 150,
  closeDelay = 300,
  orientation = 'horizontal',
  disabled = false,
  onKeyDown,
  onBlur,
  onPointerEnter,
  onPointerLeave,
  ref,
  children,
  ...props
}: MegaMenuProps<T>) => {
  const Component = as || 'div';
  const [value = '', setValueState] = useControlledState(controlledValue, defaultValue, onValueChange);
  const rootRef = useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(rootRef, ref);

  const generatedId = useId();
  const baseId = providedId ?? generatedId;

  const openTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hoverOpenedAt = useRef(0);
  const triggers = useRef(new Map<string, HTMLElement>());
  const focusOnOpen = useRef('');

  const valueRef = useRef(value);
  valueRef.current = value;

  const setValue = useCallback(
    (next: string) => {
      clearTimeout(openTimer.current);
      clearTimeout(closeTimer.current);
      if (next !== valueRef.current) {
        setValueState(next);
      }
    },
    [setValueState],
  );

  const cancelOpen = useCallback(() => clearTimeout(openTimer.current), []);

  const scheduleOpen = useCallback(
    (next: string) => {
      clearTimeout(openTimer.current);
      clearTimeout(closeTimer.current);
      const open = () => {
        hoverOpenedAt.current = Date.now();
        setValue(next);
      };
      // Moving between triggers while a panel is open switches at once.
      if (valueRef.current !== '' || openDelay <= 0) {
        open();
      } else {
        openTimer.current = setTimeout(open, openDelay);
      }
    },
    [openDelay, setValue],
  );

  useEffect(
    () => () => {
      clearTimeout(openTimer.current);
      clearTimeout(closeTimer.current);
    },
    [],
  );

  const isOpen = value !== '';

  const insideHandlers = useInteractOutside([rootRef], {
    enabled: isOpen,
    onPointerDownOutside: () => setValue(''),
  });

  const close = (refocus: boolean) => {
    const trigger = triggers.current.get(valueRef.current);
    setValue('');
    if (refocus) {
      trigger?.focus();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== 'Escape' || !isOpen) {
      return;
    }
    event.preventDefault();
    close(true);
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    onBlur?.(event);
    const next = event.relatedTarget as Node | null;
    // Focus leaving for somewhere else on the page closes the panel; focus
    // lost to nothing (a press on blank space) is the outside press's call.
    if (isOpen && next && !event.currentTarget.contains(next)) {
      close(false);
    }
  };

  const handlePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    onPointerEnter?.(event);
    clearTimeout(closeTimer.current);
  };

  const handlePointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(event);
    clearTimeout(openTimer.current);
    if (openOn !== 'hover' || event.pointerType !== 'mouse' || !isOpen) {
      return;
    }
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setValue(''), closeDelay);
  };

  const contextValue = useMemo<MegaMenuContextValue>(
    () => ({ value, setValue, openOn, orientation, disabled, baseId, scheduleOpen, cancelOpen, hoverOpenedAt, triggers, focusOnOpen }),
    [value, setValue, openOn, orientation, disabled, baseId, scheduleOpen, cancelOpen],
  );

  return (
    <MegaMenuContext.Provider value={contextValue}>
      <Component
        id={providedId}
        {...props}
        ref={mergedRef}
        data-state={isOpen ? 'open' : 'closed'}
        data-orientation={orientation}
        data-disabled={disabled ? '' : undefined}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        {...composeInsideHandlers(insideHandlers, props)}
      >
        {children}
      </Component>
    </MegaMenuContext.Provider>
  );
};

MegaMenu.displayName = 'MegaMenu';
