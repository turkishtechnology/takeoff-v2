/**
 * Attribute every focusable sidebar entry (items and submenu triggers) carries,
 * so the root can find them in document order for arrow-key movement.
 * @internal
 */
export const ITEM_ATTRIBUTE = 'data-sidebar-item';

/**
 * The root's items that can take focus, in document order: disabled entries
 * are skipped.
 * @internal
 */
export const getNavigableItems = (root: HTMLElement): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>(`[${ITEM_ATTRIBUTE}]`)).filter(item => !item.hasAttribute('disabled') && item.getAttribute('aria-disabled') !== 'true');
