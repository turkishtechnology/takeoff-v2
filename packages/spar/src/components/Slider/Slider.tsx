import { useCallback, useEffect, useMemo, useRef, useState, type ElementType } from 'react';
import { useControllableState } from '@/hooks';
import { isRtl } from '@/utils';
import { useOptionalFieldContext } from '../Field/hooks';
import { InputField } from '../Input';
import { SliderContext } from './hooks';
import type { SliderContextValue, SliderProps } from './types';
import { normalizeValues, rangeInputName, resolveBounds, toCommittedValue, valueFromPointer, valuesEqual, withThumbClamped, withThumbSwapped, pointerCoord } from './utils';

/**
 * Slider root (WAI-ARIA slider pattern). Owns the value (single or range,
 * controlled or uncontrolled), step snapping, the keyboard and pointer
 * models, thumb crossing, `Field` wiring and the hidden form inputs.
 *
 * Spar renders no visuals and adds no `data-*` attributes: position the parts
 * with the values from `useSliderContext()`. A range root is a `role="group"`;
 * a single slider forwards its `aria-label` / `aria-labelledby` to the thumb.
 */
export const Slider = <T extends ElementType = 'div'>({
  min: rawMin,
  max: rawMax,
  step: rawStep,
  range = false,
  value,
  defaultValue,
  onValueChange,
  onValueChangeEnd,
  disabled: ownDisabled,
  readOnly: ownReadOnly,
  invalid: ownInvalid,
  required: ownRequired,
  minDistance = 0,
  orientation = 'horizontal',
  formatValue,
  name,
  form,
  as,
  children,
  ...props
}: SliderProps<T>) => {
  const Component = as || 'div';
  const field = useOptionalFieldContext();

  const disabled = ownDisabled ?? field?.disabled ?? false;
  const readOnly = ownReadOnly ?? field?.readOnly ?? false;
  const invalid = ownInvalid ?? field?.invalid ?? false;
  const required = ownRequired ?? field?.required ?? false;

  const bounds = resolveBounds(rawMin, rawMax, rawStep);

  // Both branches normalize through the same path, so a controlled prop and an
  // uncontrolled default are clamped and snapped identically.
  const controlledValues = value === undefined ? undefined : normalizeValues(value, range, bounds);
  const initialValues = normalizeValues(defaultValue, range, bounds);

  // `onValueChange` is read through a ref so the commit chain (and the drag
  // listeners built on it) keeps a stable identity with inline handlers.
  const onValueChangeRef = useRef(onValueChange);
  onValueChangeRef.current = onValueChange;

  // The mode is fixed on the first render (useControllableState), like native
  // inputs.
  const emitValueChange = useCallback((next: number[]) => onValueChangeRef.current?.(toCommittedValue(next, range)), [range]);
  const [currentValues, setValues] = useControllableState<number[]>(controlledValues, initialValues, emitValueChange);
  const rawValues = currentValues ?? initialValues;

  // Re-normalized against the current bounds every render, so a runtime
  // `min` / `max` / `step` change can't leave a value off-grid. Pure
  // derivation: it never commits.
  const values = useMemo(() => normalizeValues(toCommittedValue(rawValues, range), range, bounds), [rawValues, range, bounds.min, bounds.max, bounds.step]);

  const onValueChangeEndRef = useRef(onValueChangeEnd);
  onValueChangeEndRef.current = onValueChangeEnd;
  const emitChangeEnd = useCallback((vals: number[]) => onValueChangeEndRef.current?.(toCommittedValue(vals, range)), [range]);
  const emitChangeEndRef = useRef(emitChangeEnd);
  emitChangeEndRef.current = emitChangeEnd;

  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const thumbRefs = useRef<(HTMLElement | null)[]>([]);
  const thumbDisabledRef = useRef<boolean[]>([]);
  // The values when a pointer gesture began; `onValueChangeEnd` fires on
  // release only when the drag moved them.
  const gestureStartRef = useRef<number[] | null>(null);
  // The pointer that owns the drag, so a second finger can't hijack or end it.
  const dragPointerRef = useRef<number | null>(null);

  const valuesRef = useRef(values);
  valuesRef.current = values;

  // Trim the disabled mirror to the current thumb count; thumbs rewrite
  // indices 0…n-1 during their own render, after the root.
  thumbDisabledRef.current.length = values.length;

  const valueFromPoint = useCallback(
    (point: number): number => {
      const track = trackRef.current;
      if (!track) return bounds.min;
      // Read per gesture, so a direction change needs no re-render to take effect.
      return valueFromPointer(track.getBoundingClientRect(), point, bounds, orientation, isRtl(track));
    },
    [bounds.min, bounds.max, bounds.step, orientation],
  );

  const commit = useCallback(
    (next: number[]) => {
      if (!valuesEqual(next, valuesRef.current)) setValues(next);
    },
    [setValues],
  );

  // Keyboard path: never past a neighbour, keeps `minDistance`, a disabled
  // handle never moves. Each keystroke is a settled change.
  const setThumbValue = useCallback(
    (index: number, next: number) => {
      if (disabled || readOnly || thumbDisabledRef.current[index]) return;
      const before = valuesRef.current;
      const updated = withThumbClamped(before, index, next, bounds, minDistance);
      commit(updated);
      if (!valuesEqual(updated, before)) emitChangeEnd(updated);
    },
    [disabled, readOnly, commit, emitChangeEnd, minDistance, bounds.min, bounds.max, bounds.step],
  );

  // Pointer path: crossing a neighbour swaps the two thumbs, so the pointer
  // keeps the handle it grabbed, unless a gap or a disabled neighbour forbids it.
  const startDrag = useCallback(
    (index: number, point: number, seek: boolean, pointerId: number) => {
      if (disabled || readOnly || thumbDisabledRef.current[index]) return;
      gestureStartRef.current = valuesRef.current;
      dragPointerRef.current = pointerId;
      // A thumb grab starts in place; only a track press seeks.
      if (!seek) {
        setDraggingIndex(index);
        thumbRefs.current[index]?.focus();
        return;
      }
      const { values: next, index: active } = withThumbSwapped(valuesRef.current, index, valueFromPoint(point), bounds, minDistance, thumbDisabledRef.current);
      setDraggingIndex(active);
      thumbRefs.current[active]?.focus();
      commit(next);
    },
    [disabled, readOnly, commit, valueFromPoint, minDistance, bounds.min, bounds.max, bounds.step],
  );

  useEffect(() => {
    if (draggingIndex === null) return;
    // A swap re-runs this effect but keeps `dragPointerRef`, so the same
    // pointer stays in control across the rebind.
    const ownerId = dragPointerRef.current;
    const isOwner = (event: PointerEvent) => ownerId === null || event.pointerId === ownerId;

    const settle = () => {
      setDraggingIndex(null);
      if (gestureStartRef.current && !valuesEqual(valuesRef.current, gestureStartRef.current)) emitChangeEnd(valuesRef.current);
      gestureStartRef.current = null;
      dragPointerRef.current = null;
    };

    const handleMove = (event: PointerEvent) => {
      if (!isOwner(event)) return;
      // No button held: a `pointerup` was missed (released outside the window).
      if (event.buttons === 0) {
        settle();
        return;
      }
      const { values: next, index: active } = withThumbSwapped(
        valuesRef.current,
        draggingIndex,
        valueFromPoint(pointerCoord(event, orientation)),
        bounds,
        minDistance,
        thumbDisabledRef.current,
      );
      if (active !== draggingIndex) {
        setDraggingIndex(active);
        thumbRefs.current[active]?.focus();
      }
      commit(next);
    };
    const handleEnd = (event: PointerEvent) => {
      if (!isOwner(event)) return;
      settle();
    };

    document.addEventListener('pointermove', handleMove);
    document.addEventListener('pointerup', handleEnd);
    document.addEventListener('pointercancel', handleEnd);
    return () => {
      document.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerup', handleEnd);
      document.removeEventListener('pointercancel', handleEnd);
    };
  }, [draggingIndex, valueFromPoint, commit, emitChangeEnd, minDistance, orientation, bounds.min, bounds.max, bounds.step]);

  // Unmounted mid-drag (a popover closing on release): emit the settle once.
  useEffect(
    () => () => {
      if (gestureStartRef.current && !valuesEqual(valuesRef.current, gestureStartRef.current)) emitChangeEndRef.current(valuesRef.current);
      gestureStartRef.current = null;
    },
    [],
  );

  const htmlProps = props as { 'role'?: string; 'aria-label'?: string; 'aria-labelledby'?: string };

  // Each thumb owns `role="slider"`, so a range root groups them.
  const groupAttrs = range
    ? {
        'role': htmlProps.role ?? 'group',
        'aria-labelledby': htmlProps['aria-labelledby'] ?? field?.labelId,
      }
    : {};

  // A single slider's name belongs on the thumb, not the roleless wrapper:
  // forward `aria-label` / `aria-labelledby` and strip them here.
  const { 'aria-label': rootAriaLabel, 'aria-labelledby': rootAriaLabelledby, ...singleWrapperProps } = htmlProps;
  const wrapperProps = range ? props : (singleWrapperProps as typeof props);

  const contextValue: SliderContextValue = {
    values,
    bounds,
    range,
    minDistance,
    orientation,
    disabled,
    readOnly,
    invalid,
    required,
    draggingIndex,
    trackRef,
    thumbRefs,
    thumbDisabledRef,
    formatValue,
    setThumbValue,
    startDrag,
    valueFromPoint,
    fieldId: field?.fieldId,
    labelId: field?.labelId,
    describedBy: invalid ? field?.errorId : field?.descriptionId,
    rootAriaLabel: range ? undefined : rootAriaLabel,
    rootAriaLabelledby: range ? undefined : rootAriaLabelledby,
  };

  return (
    <SliderContext.Provider value={contextValue}>
      <Component {...wrapperProps} {...groupAttrs}>
        {children}
        {/* Submitted with the form rather than through a focusable control:
            the thumb is the interactive element. A disabled slider submits
            nothing, like a disabled native control. */}
        {name &&
          !disabled &&
          (range ? (
            values.map((entry, index) => <InputField key={index} type="hidden" name={rangeInputName(name, index, values.length)} value={entry} form={form} />)
          ) : (
            <InputField type="hidden" name={name} value={values[0]} form={form} />
          ))}
      </Component>
    </SliderContext.Provider>
  );
};
