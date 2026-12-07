import type { SplitterPanelConstraints } from './types';

/** How a requested handle position snaps to the panel bounds. */
export type SplitterSnapMode = 'drag' | 'key';

/** Range a handle can move the panel before it through, in percent. */
export interface SplitterHandleBounds {
  /** Combined size of the two panels next to the handle */
  pair: number;
  /** Smallest size the previous panel can take without collapsing */
  min: number;
  /** Largest size the previous panel can take without collapsing the next one */
  max: number;
  /** Smallest reachable size: 0 when the previous panel can collapse, else `min` */
  lowest: number;
  /** Largest reachable size: `pair` when the next panel can collapse, else `max` */
  highest: number;
}

const DEFAULT_CONSTRAINTS: SplitterPanelConstraints = { minSize: 0, maxSize: 100, collapsible: false };

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

/**
 * One size per panel, summing to 100. An input with exactly one finite,
 * non-negative entry per panel is scaled to 100; anything else shares the
 * space equally.
 */
export const normalizeSizes = (input: readonly number[] | undefined, count: number): number[] => {
  if (count <= 0) {
    return [];
  }
  const valid = input?.length === count && input.every(size => Number.isFinite(size) && size >= 0);
  const total = valid ? sum(input) : 0;
  if (!valid || total <= 0) {
    return Array.from({ length: count }, () => 100 / count);
  }
  return input.map(size => (size / total) * 100);
};

/** Whether two size arrays hold the same values. */
export const sizesEqual = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((size, index) => size === b[index]);

/** Bounds of the handle between panel `index` and panel `index + 1`. */
export const getHandleBounds = (sizes: readonly number[], index: number, constraints: readonly (SplitterPanelConstraints | undefined)[]): SplitterHandleBounds => {
  const before = constraints[index] ?? DEFAULT_CONSTRAINTS;
  const after = constraints[index + 1] ?? DEFAULT_CONSTRAINTS;
  const pair = (sizes[index] ?? 0) + (sizes[index + 1] ?? 0);
  const min = Math.max(before.minSize, pair - after.maxSize);
  const max = Math.min(before.maxSize, pair - after.minSize);
  return {
    pair,
    min,
    max,
    lowest: before.collapsible && pair <= after.maxSize ? 0 : min,
    highest: after.collapsible && pair <= before.maxSize ? pair : max,
  };
};

/**
 * Sizes after asking the handle between panel `index` and `index + 1` to give
 * the previous panel `target` percent. Only those two panels change.
 *
 * Out of bounds, a collapsible panel collapses and any other stops at its
 * limit. A drag collapses past half the panel's `minSize`, so it snaps both
 * ways. A key press collapses as soon as it moves the panel below its
 * `minSize`, and one moving it back out jumps to the `minSize`.
 */
export const moveHandle = (
  sizes: readonly number[],
  index: number,
  target: number,
  constraints: readonly (SplitterPanelConstraints | undefined)[],
  mode: SplitterSnapMode,
): number[] => {
  const { pair, min, max, lowest, highest } = getHandleBounds(sizes, index, constraints);
  if (min > max) {
    return [...sizes];
  }
  const current = sizes[index] as number;
  let next = target;
  if (target < min) {
    const collapse = lowest === 0 && (mode === 'drag' ? target < min / 2 : target < current);
    next = collapse ? 0 : min;
  } else if (target > max) {
    const rest = pair - target;
    const collapse = highest === pair && (mode === 'drag' ? rest < (pair - max) / 2 : target > current);
    next = collapse ? pair : max;
  }
  const result = [...sizes];
  result[index] = next;
  result[index + 1] = pair - next;
  return result;
};
