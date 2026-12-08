/**
 * Whether `element` lays out right-to-left. Reads the computed `direction`, so
 * it follows a `dir` attribute on any ancestor (or a CSS `direction` rule)
 * without the component taking a `dir` prop. Call it from event handlers, not
 * during render: it needs a mounted element.
 */
export const isRtl = (element: Element | null | undefined): boolean => !!element && getComputedStyle(element).direction === 'rtl';

/**
 * The arrow key as a left-to-right layout would have received it: in a
 * right-to-left layout `ArrowLeft` and `ArrowRight` trade places, so a handler
 * written as "ArrowRight is next" moves along the reading direction in both.
 * Every other key is returned unchanged.
 */
export const toLtrArrowKey = (key: string, element: Element | null | undefined): string => {
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return key;
  if (!isRtl(element)) return key;
  return key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
};
