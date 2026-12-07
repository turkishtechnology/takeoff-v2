import { getHandleBounds, moveHandle, normalizeSizes, sizesEqual } from '../utils';
import type { SplitterPanelConstraints } from '../types';

const panel = (overrides: Partial<SplitterPanelConstraints> = {}): SplitterPanelConstraints => ({ minSize: 0, maxSize: 100, collapsible: false, ...overrides });

describe('normalizeSizes', () => {
  it('returns nothing without panels', () => {
    expect(normalizeSizes([50, 50], 0)).toEqual([]);
  });

  it('shares the space equally without valid sizes', () => {
    expect(normalizeSizes(undefined, 4)).toEqual([25, 25, 25, 25]);
    expect(normalizeSizes([50, 50], 4)).toEqual([25, 25, 25, 25]);
    expect(normalizeSizes([50, -1], 2)).toEqual([50, 50]);
    expect(normalizeSizes([50, Number.NaN], 2)).toEqual([50, 50]);
    expect(normalizeSizes([0, 0], 2)).toEqual([50, 50]);
  });

  it('scales one size per panel to 100', () => {
    expect(normalizeSizes([30, 70], 2)).toEqual([30, 70]);
    expect(normalizeSizes([1, 3], 2)).toEqual([25, 75]);
  });
});

describe('sizesEqual', () => {
  it('compares lengths and values', () => {
    expect(sizesEqual([50, 50], [50, 50])).toBe(true);
    expect(sizesEqual([50, 50], [40, 60])).toBe(false);
    expect(sizesEqual([50, 50], [100])).toBe(false);
  });
});

describe('getHandleBounds', () => {
  it('limits the previous panel by both panels’ min and max', () => {
    expect(getHandleBounds([50, 50], 0, [panel({ minSize: 20, maxSize: 70 }), panel({ minSize: 10, maxSize: 60 })])).toEqual({
      pair: 100,
      min: 40,
      max: 70,
      lowest: 40,
      highest: 70,
    });
  });

  it('reaches 0 or the whole pair when a neighbour can collapse', () => {
    expect(getHandleBounds([50, 50], 0, [panel({ minSize: 20, collapsible: true }), panel({ minSize: 20, collapsible: true })])).toMatchObject({
      lowest: 0,
      highest: 100,
    });
  });

  it('does not collapse a panel the other one cannot absorb', () => {
    expect(getHandleBounds([50, 50], 0, [panel({ collapsible: true }), panel({ maxSize: 80, collapsible: true })])).toMatchObject({ lowest: 20, highest: 100 });
  });

  it('falls back to open limits for unknown panels', () => {
    expect(getHandleBounds([], -1, [])).toEqual({ pair: 0, min: 0, max: 0, lowest: 0, highest: 0 });
  });
});

describe('moveHandle', () => {
  const plain = [panel({ minSize: 20 }), panel({ minSize: 20 })];
  const collapsible = [panel({ minSize: 20, collapsible: true }), panel({ minSize: 20, collapsible: true })];

  it('moves the two panels next to the handle only', () => {
    expect(moveHandle([20, 40, 40], 1, 30, [panel(), panel(), panel()], 'drag')).toEqual([20, 30, 50]);
  });

  it('stops at the limits of panels that cannot collapse', () => {
    expect(moveHandle([50, 50], 0, 5, plain, 'drag')).toEqual([20, 80]);
    expect(moveHandle([50, 50], 0, 95, plain, 'drag')).toEqual([80, 20]);
    expect(moveHandle([50, 50], 0, 5, plain, 'key')).toEqual([20, 80]);
  });

  it('collapses on a drag past half the min size, and snaps back out', () => {
    expect(moveHandle([50, 50], 0, 11, collapsible, 'drag')).toEqual([20, 80]);
    expect(moveHandle([50, 50], 0, 9, collapsible, 'drag')).toEqual([0, 100]);
    expect(moveHandle([50, 50], 0, 89, collapsible, 'drag')).toEqual([80, 20]);
    expect(moveHandle([50, 50], 0, 91, collapsible, 'drag')).toEqual([100, 0]);
    expect(moveHandle([0, 100], 0, 9, collapsible, 'drag')).toEqual([0, 100]);
    expect(moveHandle([0, 100], 0, 12, collapsible, 'drag')).toEqual([20, 80]);
  });

  it('collapses on a key press below the min size, and jumps back to it', () => {
    expect(moveHandle([20, 80], 0, 10, collapsible, 'key')).toEqual([0, 100]);
    expect(moveHandle([0, 100], 0, 10, collapsible, 'key')).toEqual([20, 80]);
    expect(moveHandle([80, 20], 0, 90, collapsible, 'key')).toEqual([100, 0]);
    expect(moveHandle([100, 0], 0, 90, collapsible, 'key')).toEqual([80, 20]);
  });

  it('keeps the sizes when the limits leave no room', () => {
    expect(moveHandle([50, 50], 0, 30, [panel({ minSize: 60 }), panel({ minSize: 60 })], 'drag')).toEqual([50, 50]);
  });
});
