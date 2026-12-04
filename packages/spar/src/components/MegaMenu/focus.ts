/** Elements that take focus with Tab, in document order. */
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Attribute that marks the list-level controls (triggers and top-level
 * links) the arrow keys move between.
 * @internal
 */
export const NAV_ATTRIBUTE = 'data-mega-menu-nav';

/**
 * First element in `container` that takes focus with Tab.
 * @internal
 */
export const getFirstFocusable = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).find(element => !element.hidden && element.getAttribute('aria-disabled') !== 'true') ?? null;
