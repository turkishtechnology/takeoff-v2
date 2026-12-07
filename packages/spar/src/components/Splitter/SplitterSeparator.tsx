import { useRef, type ElementType, type KeyboardEvent, type PointerEvent } from 'react';
import { useSplitterContext, useSplitterHandleContext } from './hooks';
import { getHandleBounds, moveHandle } from './utils';
import type { SplitterSeparatorProps } from './types';

/** Percent an arrow key moves the handle. */
const KEYBOARD_STEP = 10;

interface DragState {
  pointerId: number;
  start: number;
  sizes: number[];
  /** Combined panel length along the axis, in px */
  total: number;
  /** -1 when the row runs right to left */
  sign: number;
}

const isRtl = (element: Element) => getComputedStyle(element).direction === 'rtl';

/**
 * The window-splitter control inside a `SplitterHandle`: a focusable
 * `role="separator"` whose value is the previous panel's size.
 *
 * - Pointer: drag with pointer capture (mouse, pen, touch).
 * - Left / Right (horizontal) or Up / Down (vertical): move 10%, flipped
 *   for a right-to-left row.
 * - Home / End: move to the minimum / maximum, collapsing a collapsible panel.
 * - Enter: collapse or restore a collapsible neighbour.
 *
 * Consumer `onKeyDown` / `onPointerDown` handlers run first; calling
 * `preventDefault()` in them skips the built-in behavior.
 */
export const SplitterSeparator = <T extends ElementType = 'div'>({
  as,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  style,
  children,
  ...props
}: SplitterSeparatorProps<T>) => {
  const Component = as || 'div';
  const { orientation, panelIds, panels, sizes, setSizes } = useSplitterContext();
  const { index, disabled, setDragging, toggleCollapse } = useSplitterHandleContext();
  const dragRef = useRef<DragState | null>(null);
  const horizontal = orientation === 'horizontal';
  const active = index >= 0 && !disabled;
  const bounds = getHandleBounds(sizes, index, panels);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !active) {
      return;
    }
    const current = sizes[index] as number;
    const sign = horizontal && isRtl(event.currentTarget) ? -1 : 1;
    const decrease = horizontal ? 'ArrowLeft' : 'ArrowUp';
    const increase = horizontal ? 'ArrowRight' : 'ArrowDown';
    let target: number;
    if (event.key === decrease) {
      target = current - KEYBOARD_STEP * sign;
    } else if (event.key === increase) {
      target = current + KEYBOARD_STEP * sign;
    } else if (event.key === 'Home') {
      target = bounds.lowest;
    } else if (event.key === 'End') {
      target = bounds.highest;
    } else {
      if (event.key === 'Enter' && toggleCollapse()) {
        event.preventDefault();
      }
      return;
    }
    event.preventDefault();
    setSizes(moveHandle(sizes, index, target, panels, 'key'));
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event);
    if (event.defaultPrevented || !active || event.button !== 0) {
      return;
    }
    const axis = horizontal ? 'width' : 'height';
    const total = panels.reduce((length, panel) => length + panel.node.getBoundingClientRect()[axis], 0);
    if (total <= 0) {
      return;
    }
    // Keeps the press from selecting text; focus the separator by hand.
    event.preventDefault();
    event.currentTarget.focus();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      start: horizontal ? event.clientX : event.clientY,
      sizes: [...sizes],
      total,
      sign: horizontal && isRtl(event.currentTarget) ? -1 : 1,
    };
    setDragging(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    const delta = (((horizontal ? event.clientX : event.clientY) - drag.start) * drag.sign * 100) / drag.total;
    setSizes(moveHandle(drag.sizes, index, (drag.sizes[index] as number) + delta, panels, 'drag'));
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) {
      return;
    }
    dragRef.current = null;
    setDragging(false);
  };

  return (
    <Component
      role="separator"
      tabIndex={active ? 0 : undefined}
      {...props}
      aria-orientation={horizontal ? 'vertical' : 'horizontal'}
      aria-valuenow={index >= 0 ? Math.round(sizes[index] as number) : undefined}
      aria-valuemin={index >= 0 ? Math.round(bounds.lowest) : undefined}
      aria-valuemax={index >= 0 ? Math.round(bounds.highest) : undefined}
      aria-controls={panelIds[index]}
      aria-disabled={disabled || undefined}
      style={{ touchAction: 'none', ...style }}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event: PointerEvent<HTMLDivElement>) => {
        onPointerUp?.(event);
        endDrag(event);
      }}
      onPointerCancel={(event: PointerEvent<HTMLDivElement>) => {
        onPointerCancel?.(event);
        endDrag(event);
      }}
      onLostPointerCapture={(event: PointerEvent<HTMLDivElement>) => {
        onLostPointerCapture?.(event);
        endDrag(event);
      }}
    >
      {children}
    </Component>
  );
};

SplitterSeparator.displayName = 'SplitterSeparator';
