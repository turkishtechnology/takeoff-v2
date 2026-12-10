import type { KeyboardEvent, PointerEvent } from 'react';
import { toLtrArrowKey } from '@/utils';
import { useSliderContext } from './hooks';
import type { SliderThumbProps } from './types';
import { PAGE_STEP_MULTIPLIER, pointerCoord, thumbBounds, thumbLabel } from './utils';

/**
 * A `role="slider"` handle. Owns the keyboard model (arrows, PageUp/PageDown,
 * Home/End), the pointer grab, the ARIA value surface (bounded by its
 * neighbours and `minDistance`) and the Field wiring. Position it with the
 * value from `useSliderContext().values[index]`.
 *
 * `role`, `tabIndex` and the `aria-value*` / state attributes are owned by the
 * thumb. `aria-label`, `aria-labelledby`, `aria-describedby` and `id` given as
 * props win over the defaults.
 */
export const SliderThumb = ({ index = 0, disabled: ownDisabled, children, ref, onKeyDown, onPointerDown, ...props }: SliderThumbProps) => {
  const {
    values,
    bounds,
    range,
    minDistance,
    orientation,
    disabled,
    readOnly,
    invalid,
    required,
    formatValue,
    setThumbValue,
    startDrag,
    thumbRefs,
    thumbDisabledRef,
    fieldId,
    labelId,
    describedBy,
    rootAriaLabel,
    rootAriaLabelledby,
  } = useSliderContext();

  const value = values[index] ?? bounds.min;
  // Registered by index so the root skips it as a drag target and treats it as
  // a wall a neighbour cannot push past.
  const isDisabled = disabled || Boolean(ownDisabled);
  thumbDisabledRef.current[index] = isDisabled;

  // A thumb never announces a range it cannot reach.
  const { min: lowerBound, max: upperBound } = thumbBounds(values, index, bounds, minDistance);

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    onKeyDown?.(event);
    if (isDisabled || readOnly || event.defaultPrevented) return;

    const page = bounds.step * PAGE_STEP_MULTIPLIER;
    // Home/End target the absolute bounds; the clamp stops a range thumb
    // against its partner.
    const next = {
      ArrowRight: value + bounds.step,
      ArrowUp: value + bounds.step,
      ArrowLeft: value - bounds.step,
      ArrowDown: value - bounds.step,
      PageUp: value + page,
      PageDown: value - page,
      Home: bounds.min,
      End: bounds.max,
      // A horizontal rail runs along the text direction, so in RTL ArrowLeft
      // points at the larger values. A vertical rail keeps the physical keys.
    }[orientation === 'horizontal' ? toLtrArrowKey(event.key, event.currentTarget) : event.key];

    if (next === undefined) return;
    event.preventDefault();
    setThumbValue(index, next);
  };

  const handlePointerDown = (event: PointerEvent<HTMLSpanElement>) => {
    onPointerDown?.(event);
    if (isDisabled || readOnly || event.defaultPrevented || event.button !== 0) return;
    // Grabs THIS handle in place (no seek), so a click never jumps the value.
    event.preventDefault();
    event.stopPropagation();
    startDrag(index, pointerCoord(event, orientation), false, event.pointerId);
  };

  return (
    <span
      {...props}
      role="slider"
      tabIndex={isDisabled ? -1 : 0}
      aria-valuemin={lowerBound}
      aria-valuemax={upperBound}
      aria-valuenow={value}
      // Dropped without a formatter rather than duplicating aria-valuenow.
      aria-valuetext={formatValue ? formatValue(value) : undefined}
      aria-orientation={orientation}
      aria-disabled={isDisabled || undefined}
      aria-readonly={readOnly || undefined}
      aria-invalid={invalid || undefined}
      aria-required={required || undefined}
      // Range handles get Minimum/Maximum/Value N; a single slider takes its
      // name from the Field, a root `aria-label`, or its own `aria-label`.
      aria-label={props['aria-label'] ?? thumbLabel(index, values.length) ?? rootAriaLabel}
      // A range's group carries the label, so its thumbs keep their own names.
      aria-labelledby={props['aria-labelledby'] ?? (range ? undefined : (rootAriaLabelledby ?? labelId))}
      aria-describedby={props['aria-describedby'] ?? describedBy}
      // Only the first thumb adopts the Field id, so `Field.Label` focuses it.
      id={props.id ?? (index === 0 ? fieldId : undefined)}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      ref={(node: HTMLSpanElement | null) => {
        thumbRefs.current[index] = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
    >
      {children}
    </span>
  );
};
