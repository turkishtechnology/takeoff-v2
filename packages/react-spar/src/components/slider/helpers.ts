import type { CSSProperties } from 'react';

import { DEFAULT_MAX, DEFAULT_MIN, DEFAULT_SPAN, DEFAULT_STEP } from './defaults';
import type { SliderOrientation } from './types';

// Visual helpers. The value math (snapping, clamping against neighbours,
// thumb crossing, pointer mapping) lives in Spar's `Slider`.

/** Resolved numeric surface every part reads from. */
export interface SliderBounds {
  min: number;
  max: number;
  step: number;
}

export const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);

/**
 * Resolves the numeric surface the same way Spar does, for the root's dev
 * warning: non-finite bounds fall back to the defaults, a max at or below min
 * falls back to a DEFAULT_SPAN above min, and a non-positive step falls back
 * to the default.
 */
export const resolveBounds = (rawMin: number = DEFAULT_MIN, rawMax: number = DEFAULT_MAX, rawStep: number = DEFAULT_STEP): SliderBounds => {
  const min = Number.isFinite(rawMin) ? rawMin : DEFAULT_MIN;
  const max = Number.isFinite(rawMax) && rawMax > min ? rawMax : min + DEFAULT_SPAN;
  const step = Number.isFinite(rawStep) && rawStep > 0 ? rawStep : DEFAULT_STEP;
  return { min, max, step };
};

/**
 * `(… * 100) / span` rather than a pre-divided fraction keeps round
 * percentages exact (0.3 * 100 floats to 30.000000000000004); the clamp
 * re-tightens boundary cases IEEE-754 division can nudge past the edge.
 */
export const toPercent = (value: number, { min, max }: SliderBounds): number => clamp(((value - min) * 100) / (max - min), 0, 100);

/**
 * Positions a part along the rail. Written as an inline style because a
 * continuous value is not a `data-*` hook; the logical property flips with the
 * axis so the same percentage reads correctly in both orientations (and in RTL
 * for the horizontal one).
 */
export const offsetStyle = (percent: number, orientation: SliderOrientation): CSSProperties =>
  orientation === 'vertical' ? { insetBlockEnd: `${percent}%` } : { insetInlineStart: `${percent}%` };

/** Offsets *and* sizes a band along the rail — the filled portion. */
export const bandStyle = (start: number, end: number, orientation: SliderOrientation): CSSProperties =>
  orientation === 'vertical' ? { insetBlockEnd: `${start}%`, height: `${end - start}%` } : { insetInlineStart: `${start}%`, width: `${end - start}%` };

/**
 * The display convention for a value, shared by the drag tooltip and
 * `Slider.Value` so the two readouts can never disagree: the root's formatter
 * when there is one, the raw number otherwise.
 */
export const formatValueText = (value: number, formatValue?: (value: number) => string): string => formatValue?.(value) ?? String(value);

/** Tick positions for `Slider.Ticks`, or `null` when the grid is too dense. */
export const tickPercents = ({ min, max, step }: SliderBounds, limit: number): number[] | null => {
  const raw = (max - min) / step;
  // Snap IEEE-754 dust off the quotient before flooring: an exact grid like
  // 0–1 @ step 0.1 divides as 9.999999999999998, so a bare `Math.floor` would
  // drop the tick at `max`. Round only when raw sits within a hair of an
  // integer; a genuinely off-grid max still floors to the last whole step.
  const steps = Math.abs(raw - Math.round(raw)) < 1e-9 ? Math.round(raw) : Math.floor(raw);
  const count = steps + 1;
  if (count > limit) return null;
  return Array.from({ length: count }, (_, index) => toPercent(min + index * step, { min, max, step }));
};
