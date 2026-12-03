import {
  useCallback,
  useEffect,
  useRef,
  type ElementType,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { useMergedRef } from '@/hooks';
import { useDropdownMenuContext } from '../DropdownMenu/hooks';
import type { DropdownMenuAnchor } from '../DropdownMenu/types';
import { useContextMenuContext } from './hooks';
import type { ContextMenuTriggerProps } from './types';

/** How long a touch or pen press is held before the menu opens. */
export const CONTEXT_MENU_LONG_PRESS_MS = 500;
/** How far a held press may drift before it counts as a scroll or drag instead. */
export const CONTEXT_MENU_LONG_PRESS_MOVE_PX = 10;

const pointAnchor = (x: number, y: number, contextElement: Element): DropdownMenuAnchor => ({
  getBoundingClientRect: () => ({ x, y, width: 0, height: 0, top: y, right: x, bottom: y, left: x }),
  contextElement,
});

/**
 * The area that opens the context menu: right-click (`contextmenu`), a touch or pen press held
 * still for {@link CONTEXT_MENU_LONG_PRESS_MS}, or Shift+F10 / the ContextMenu key while focus is
 * inside it. Handlers passed by the consumer run first; `preventDefault()` in one cancels opening.
 */
export const ContextMenuTrigger = <T extends ElementType = 'div'>({
  as,
  onContextMenu,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
  style,
  ref,
  ...props
}: ContextMenuTriggerProps<T>) => {
  const Component = as || 'div';
  const menu = useDropdownMenuContext();
  const { openAt, setArea } = useContextMenuContext();
  const press = useRef<{ x: number; y: number; timer: ReturnType<typeof setTimeout> } | null>(null);
  const areaRef = useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(areaRef, ref);

  useEffect(() => {
    setArea(areaRef.current);
    return () => setArea(null);
  }, [setArea]);

  const cancelPress = useCallback(() => {
    if (press.current) clearTimeout(press.current.timer);
    press.current = null;
  }, []);
  useEffect(() => cancelPress, [cancelPress]);

  const handleContextMenu = (event: ReactMouseEvent<HTMLDivElement>) => {
    onContextMenu?.(event);
    cancelPress();
    // Disabled: leave the browser's own menu in place.
    if (event.defaultPrevented || menu.disabled) return;
    event.preventDefault();
    openAt(pointAnchor(event.clientX, event.clientY, event.currentTarget), 'content');
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event);
    cancelPress();
    // Mouse users have the right button; iOS fires no `contextmenu` for a held touch.
    if (event.defaultPrevented || menu.disabled || event.pointerType === 'mouse') return;
    const { clientX: x, clientY: y, currentTarget } = event;
    press.current = {
      x,
      y,
      timer: setTimeout(() => {
        press.current = null;
        openAt(pointAnchor(x, y, currentTarget), 'content');
      }, CONTEXT_MENU_LONG_PRESS_MS),
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    if (press.current && Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y) > CONTEXT_MENU_LONG_PRESS_MOVE_PX) {
      cancelPress();
    }
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    onPointerUp?.(event);
    cancelPress();
  };

  const handlePointerCancel = (event: ReactPointerEvent<HTMLDivElement>) => {
    onPointerCancel?.(event);
    cancelPress();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || menu.disabled) return;
    if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
      event.preventDefault();
      // Keyboard opening has no pointer: place the menu by the focused element.
      openAt(event.target as HTMLElement, 'first');
    }
  };

  const triggerProps = {
    ...props,
    'ref': mergedRef,
    'data-state': menu.open ? 'open' : 'closed',
    'data-disabled': menu.disabled ? '' : undefined,
    // iOS shows its own callout (copy, look up) for a held press.
    'style': { WebkitTouchCallout: 'none' as const, ...style },
    'onContextMenu': handleContextMenu,
    'onPointerDown': handlePointerDown,
    'onPointerMove': handlePointerMove,
    'onPointerUp': handlePointerUp,
    'onPointerCancel': handlePointerCancel,
    'onKeyDown': handleKeyDown,
  };

  return <Component {...triggerProps} />;
};

ContextMenuTrigger.displayName = 'ContextMenuTrigger';
