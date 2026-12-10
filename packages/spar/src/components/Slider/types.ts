import type { ElementType, ReactNode, RefObject } from 'react';
import type { Orientation, PolymorphicProps } from '../../types';
import type { SliderBounds } from './utils';

/**
 * Own props for the Slider root component
 */
export interface SliderOwnProps {
  /**
   * Lowest value. Non-finite values fall back to 0.
   * @defaultValue 0
   */
  min?: number;

  /**
   * Highest value. A max at or below `min` falls back to `min + 100`.
   * @defaultValue 100
   */
  max?: number;

  /**
   * Granularity; values snap to the grid counted from `min`.
   * @defaultValue 1
   */
  step?: number;

  /**
   * Range mode: the value is an ascending array, one thumb per entry.
   * @defaultValue false
   */
  range?: boolean;

  /** Controlled value: a number, or an array in range mode. Mode is fixed on the first render. */
  value?: number | number[];

  /** Uncontrolled initial value. Defaults to `min`, or `[min, max]` in range mode. */
  defaultValue?: number | number[];

  /** Called on every committed change (drag frames included). */
  onValueChange?: (value: number | number[]) => void;

  /** Called once when an interaction settles: a key press, or a pointer release that moved the value. */
  onValueChangeEnd?: (value: number | number[]) => void;

  /** Disables every thumb. Inherited from a surrounding `Field` when omitted. */
  disabled?: boolean;

  /** The value shows but no interaction commits. Inherited from a surrounding `Field` when omitted. */
  readOnly?: boolean;

  /** Exposed on the thumbs as `aria-invalid`. Inherited from a surrounding `Field` when omitted. */
  invalid?: boolean;

  /** Exposed on the thumbs as `aria-required`. Inherited from a surrounding `Field` when omitted. */
  required?: boolean;

  /**
   * Minimum gap kept between adjacent range thumbs, in value units. A positive
   * gap turns crossing off.
   * @defaultValue 0
   */
  minDistance?: number;

  /**
   * Axis of the rail; selects the pointer axis.
   * @defaultValue 'horizontal'
   */
  orientation?: Orientation;

  /** Formats a value for `aria-valuetext`. */
  formatValue?: (value: number) => string;

  /** Form field name. A range submits `-min` / `-max` (or `-1`, `-2`, …) inputs. A disabled slider submits nothing. */
  name?: string;

  /** Associates the hidden inputs with a form by id. */
  form?: string;

  children?: ReactNode;
}

export type SliderProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, SliderOwnProps>;

/** The rail. A pointer press seeks the nearest movable thumb and starts dragging it. */
export type SliderTrackProps = PolymorphicProps<'div', 'div'>;

/** Own props for one thumb */
export interface SliderThumbOwnProps {
  /**
   * Position of the thumb among the values.
   * @defaultValue 0
   */
  index?: number;

  /** Disables this handle only; it also becomes a wall its neighbours cannot cross. */
  disabled?: boolean;

  children?: ReactNode;
}

/** A `role="slider"` handle. */
export type SliderThumbProps = PolymorphicProps<'span', 'span', SliderThumbOwnProps>;

export interface SliderContextValue {
  /** Committed thumb values: one entry for a single slider, ascending entries for a range. */
  values: number[];
  /** Resolved `min` / `max` / `step`. */
  bounds: SliderBounds;
  range: boolean;
  minDistance: number;
  orientation: Orientation;
  /** Resolved states (own prop, else the surrounding Field). */
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  required: boolean;
  /** Index of the thumb being dragged, or `null`. */
  draggingIndex: number | null;
  /** Attached by `Slider.Track`; measured to map pointer coordinates. */
  trackRef: RefObject<HTMLDivElement | null>;
  /** Thumb nodes by index, so a drag or track press can focus the active handle. */
  thumbRefs: RefObject<(HTMLElement | null)[]>;
  /** Resolved disabled state of each thumb by index. */
  thumbDisabledRef: RefObject<boolean[]>;
  formatValue?: ((value: number) => string) | undefined;
  /** Moves a thumb from the keyboard, clamped against its neighbours. */
  setThumbValue: (index: number, next: number) => void;
  /** Starts a drag on `index`; `seek` moves the thumb to `point` first (track press). */
  startDrag: (index: number, point: number, seek: boolean, pointerId: number) => void;
  /** Maps a viewport coordinate along the axis onto the value scale. */
  valueFromPoint: (point: number) => number;
  /** Field wiring. */
  fieldId?: string | undefined;
  labelId?: string | undefined;
  describedBy?: string | undefined;
  /** Root `aria-label` / `aria-labelledby`, forwarded to a single slider's thumb. */
  rootAriaLabel?: string | undefined;
  rootAriaLabelledby?: string | undefined;
}
