import type { PointerEvent } from 'react';
import { useSliderContext } from './hooks';
import type { SliderTrackProps } from './types';
import { closestThumbIndex, pointerCoord } from './utils';

/**
 * The rail. Press-to-seek: a press grabs the nearest movable thumb, moves it to
 * the pressed point and keeps dragging it, so a tap jumps the value and a drag
 * continues in one gesture. Measured to map pointer coordinates.
 */
export const SliderTrack = ({ children, ref, onPointerDown, ...props }: SliderTrackProps) => {
  const { values, disabled, readOnly, orientation, valueFromPoint, startDrag, trackRef, thumbDisabledRef } = useSliderContext();

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event);
    if (disabled || readOnly || event.defaultPrevented || event.button !== 0) return;
    // Keeps the press from selecting surrounding text mid-drag; the thumb
    // takes focus itself.
    event.preventDefault();
    const point = pointerCoord(event, orientation);
    startDrag(closestThumbIndex(values, valueFromPoint(point), thumbDisabledRef.current), point, true, event.pointerId);
  };

  return (
    <div
      {...props}
      onPointerDown={handlePointerDown}
      ref={node => {
        trackRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
    >
      {children}
    </div>
  );
};
