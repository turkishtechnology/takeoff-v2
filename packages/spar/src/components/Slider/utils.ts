import type { Orientation } from '../../types';

/**
 * Slider value math. Pure functions, so the keyboard clamp, the drag clamp and
 * every thumb's `aria-valuemin` / `aria-valuemax` read from one place and can
 * never disagree.
 */

export const DEFAULT_MIN = 0;
export const DEFAULT_MAX = 100;
export const DEFAULT_STEP = 1;
/** Span used to synthesize a max when the given one is invalid (non-finite or at/below min). */
export const DEFAULT_SPAN = 100;
/** PageUp/PageDown move by this multiple of `step` (APG slider pattern). */
export const PAGE_STEP_MULTIPLIER = 10;
/** Accessible names for a two-handle range. */
export const RANGE_THUMB_LABELS = ['Minimum', 'Maximum'] as const;

/** Resolved numeric surface every part reads from. */
export interface SliderBounds {
  min: number;
  max: number;
  step: number;
}

export const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);

// Number of decimals a value carries, including the exponent form Number
// stringifies small steps into (1e-7). Used to re-round after step math so
// `0.1 * 3` does not surface as 0.30000000000000004 in the committed value.
const decimalsOf = (value: number): number => {
  if (!Number.isFinite(value)) return 0;
  const text = String(value);
  const exponent = text.indexOf('e-');
  if (exponent !== -1) {
    const fraction = text.slice(0, exponent).split('.')[1]?.length ?? 0;
    return fraction + Number(text.slice(exponent + 2));
  }
  const dot = text.indexOf('.');
  return dot === -1 ? 0 : text.length - dot - 1;
};

const roundTo = (value: number, decimals: number): number => (decimals > 0 ? Number(value.toFixed(Math.min(decimals, 15))) : Math.round(value));

/**
 * Non-finite bounds fall back to the defaults, a max at or below min falls back
 * to `DEFAULT_SPAN` above min, and a non-positive step falls back to the
 * default.
 */
export const resolveBounds = (rawMin: number = DEFAULT_MIN, rawMax: number = DEFAULT_MAX, rawStep: number = DEFAULT_STEP): SliderBounds => {
  const min = Number.isFinite(rawMin) ? rawMin : DEFAULT_MIN;
  const max = Number.isFinite(rawMax) && rawMax > min ? rawMax : min + DEFAULT_SPAN;
  const step = Number.isFinite(rawStep) && rawStep > 0 ? rawStep : DEFAULT_STEP;
  return { min, max, step };
};

/** Snaps a raw value onto the step grid counted from `min`, then clamps it. */
export const snap = (value: number, { min, max, step }: SliderBounds): number => {
  if (!Number.isFinite(value)) return min;
  const steps = Math.round((value - min) / step);
  const snapped = min + steps * step;
  return clamp(roundTo(snapped, Math.max(decimalsOf(step), decimalsOf(min))), min, max);
};

/**
 * `(… * 100) / span` rather than a pre-divided fraction keeps round
 * percentages exact; the clamp re-tightens boundary cases IEEE-754 division
 * can nudge past the edge.
 */
export const toPercent = (value: number, { min, max }: SliderBounds): number => clamp(((value - min) * 100) / (max - min), 0, 100);

/** Inverse of `toPercent`: maps a 0–1 track ratio back onto the value scale. */
export const fromRatio = (ratio: number, { min, max }: SliderBounds): number => min + ratio * (max - min);

/** The rail box, as much of it as the geometry needs. */
export interface RailRect {
  left: number;
  width: number;
  bottom: number;
  height: number;
}

/** Reads the event coordinate that travels along the rail. */
export const pointerCoord = (event: { clientX: number; clientY: number }, orientation: Orientation): number => (orientation === 'vertical' ? event.clientY : event.clientX);

/**
 * Maps a pointer coordinate onto the value scale using the measured rail. A
 * vertical rail runs bottom-to-top: its bottom edge is `min`. A horizontal
 * rail runs along the text direction: `min` is its left edge, or its right
 * edge when `rtl` is set.
 */
export const valueFromPointer = (rect: RailRect, point: number, bounds: SliderBounds, orientation: Orientation, rtl = false): number => {
  const horizontalOffset = rtl ? rect.left + rect.width - point : point - rect.left;
  const ratio = orientation === 'vertical' ? (rect.height === 0 ? 0 : (rect.bottom - point) / rect.height) : rect.width === 0 ? 0 : horizontalOffset / rect.width;
  return snap(fromRatio(clamp(ratio, 0, 1), bounds), bounds);
};

/**
 * Normalizes any accepted value shape into the internal thumb array: one entry
 * for a single slider, two or more ascending entries for a range. Every entry
 * is snapped and clamped.
 */
export const normalizeValues = (value: number | readonly number[] | undefined, range: boolean, bounds: SliderBounds): number[] => {
  if (range) {
    const seeded = Array.isArray(value) && value.length >= 2 ? value : [bounds.min, bounds.max];
    // Sorted rather than pair-swapped so any handle count normalizes the same
    // way: the array a consumer passes decides how many thumbs render.
    return seeded.map(entry => snap(entry, bounds)).sort((a, b) => a - b);
  }
  return [snap(Array.isArray(value) ? value[0] : ((value as number | undefined) ?? bounds.min), bounds)];
};

/** Converts the internal thumb array back into the committed public shape. */
export const toCommittedValue = (values: number[], range: boolean): number | number[] => (range ? [...values] : (values[0] as number));

/**
 * Form field name for one thumb of a range: `-min` / `-max` for two handles,
 * a 1-based positional suffix past two.
 */
export const rangeInputName = (name: string, index: number, count: number): string => (count === 2 ? (index === 0 ? `${name}-min` : `${name}-max`) : `${name}-${index + 1}`);

export const valuesEqual = (a: number[], b: number[]): boolean => a.length === b.length && a.every((entry, index) => entry === b[index]);

/**
 * Accessible name for a handle: minimum/maximum for a two-handle range, the
 * position beyond that, none for a single slider (it takes its name from the
 * surrounding Field or an `aria-label`).
 */
export const thumbLabel = (index: number, count: number): string | undefined => {
  if (count < 2) return undefined;
  if (count === 2) return RANGE_THUMB_LABELS[index];
  return `Value ${index + 1}`;
};

/**
 * Index of the thumb a track press should grab. Ties resolve to the later
 * thumb so a range collapsed at `min` can still be opened by pressing to its
 * right. Disabled handles are skipped unless every thumb is disabled.
 */
export const closestThumbIndex = (values: number[], target: number, disabled: boolean[] = []): number => {
  let index = 0;
  let best = Infinity;
  let found = false;
  values.forEach((entry, current) => {
    if (disabled[current]) return;
    const distance = Math.abs(entry - target);
    if (distance <= best) {
      best = distance;
      index = current;
      found = true;
    }
  });
  if (found) return index;

  values.forEach((entry, current) => {
    const distance = Math.abs(entry - target);
    if (distance <= best) {
      best = distance;
      index = current;
    }
  });
  return index;
};

/**
 * The `[min, max]` slot a thumb may occupy: bounded by its neighbours, pulled
 * in by `minDistance`. When the gap cannot be honoured the gapped bounds would
 * invert, so it falls back to the hard neighbour bounds.
 */
export const thumbBounds = (values: number[], index: number, bounds: SliderBounds, minDistance = 0): { min: number; max: number } => {
  const hardLower = index > 0 ? (values[index - 1] as number) : bounds.min;
  const hardUpper = index < values.length - 1 ? (values[index + 1] as number) : bounds.max;
  const lower = index > 0 ? hardLower + minDistance : bounds.min;
  const upper = index < values.length - 1 ? hardUpper - minDistance : bounds.max;
  return lower <= upper ? { min: lower, max: upper } : { min: hardLower, max: hardUpper };
};

/** Keyboard path: writes `next` into `index`, clamped against the neighbours. */
export const withThumbClamped = (values: number[], index: number, next: number, bounds: SliderBounds, minDistance = 0): number[] => {
  const { min: lower, max: upper } = thumbBounds(values, index, bounds, minDistance);
  const updated = [...values];
  updated[index] = clamp(snap(next, bounds), lower, upper);
  return updated;
};

const swap = (values: number[], a: number, b: number): void => {
  const held = values[a] as number;
  values[a] = values[b] as number;
  values[b] = held;
};

/**
 * Drag path: a thumb that crosses its neighbour swaps roles with it instead of
 * sticking. Crossing is off when `minDistance` is positive or an adjacent
 * thumb is disabled. Returns the values and the index the pointer now drives.
 */
export const withThumbSwapped = (
  values: number[],
  index: number,
  next: number,
  bounds: SliderBounds,
  minDistance = 0,
  disabled: boolean[] = [],
): { values: number[]; index: number } => {
  const lowerBlocked = index > 0 && disabled[index - 1];
  const upperBlocked = index < values.length - 1 && disabled[index + 1];

  if (minDistance > 0 || lowerBlocked || upperBlocked) {
    const { min: lower, max: upper } = thumbBounds(values, index, bounds, minDistance);
    const updated = [...values];
    updated[index] = clamp(snap(next, bounds), lower, upper);
    return { values: updated, index };
  }

  const updated = [...values];
  updated[index] = snap(next, bounds);

  let active = index;
  while (active > 0 && (updated[active] as number) < (updated[active - 1] as number)) {
    swap(updated, active, active - 1);
    active -= 1;
  }
  while (active < updated.length - 1 && (updated[active] as number) > (updated[active + 1] as number)) {
    swap(updated, active, active + 1);
    active += 1;
  }

  return { values: updated, index: active };
};
