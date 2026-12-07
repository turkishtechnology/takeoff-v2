import type { AnchorContainer } from './types';

const isWindow = (container: AnchorContainer): container is Window => typeof window !== 'undefined' && container === window;

/**
 * Whether `href` is an in-page fragment (`#id`) the anchor can spy on.
 */
export const isFragmentHref = (href: string | undefined): href is string => typeof href === 'string' && href.length > 1 && href.startsWith('#');

/**
 * The element a fragment href points at, or `null`.
 */
export const getAnchorTarget = (href: string): HTMLElement | null => {
  if (typeof document === 'undefined' || !isFragmentHref(href)) return null;
  let id = href.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    // A malformed escape is looked up as written.
  }
  return document.getElementById(id);
};

/**
 * Top edge of the container's visible area, in viewport coordinates.
 */
const getContainerTop = (container: AnchorContainer) => (isWindow(container) ? 0 : container.getBoundingClientRect().top);

const getViewportHeight = (container: AnchorContainer) => (isWindow(container) ? container.innerHeight : container.clientHeight);

const isScrolledToEnd = (container: AnchorContainer) => {
  if (isWindow(container)) {
    const root = container.document.documentElement;
    const scrollHeight = root.scrollHeight;
    return scrollHeight > container.innerHeight && container.scrollY + container.innerHeight >= scrollHeight - 1;
  }
  return container.scrollHeight > container.clientHeight && container.scrollTop + container.clientHeight >= container.scrollHeight - 1;
};

/**
 * Picks the current section: the one whose top most recently crossed the
 * activation line (`offset` px from the container top, plus `bounds`). When
 * the container is scrolled to its end, sections that can never reach the
 * line count as reached once they are on screen, so the last one can become
 * current. Returns `''` when no section has been reached.
 */
export const getCurrentAnchor = (hrefs: Iterable<string>, container: AnchorContainer, offset: number, bounds: number): string => {
  const containerTop = getContainerTop(container);
  const atEnd = isScrolledToEnd(container);
  const viewportHeight = getViewportHeight(container);
  let current = '';
  let currentTop = -Infinity;

  for (const href of hrefs) {
    const target = getAnchorTarget(href);
    if (!target) continue;
    const top = target.getBoundingClientRect().top - containerTop;
    const reached = top <= offset + bounds || (atEnd && top < viewportHeight);
    if (reached && top >= currentTop) {
      current = href;
      currentTop = top;
    }
  }
  return current;
};

/**
 * Scrolls `container` so `target`'s top sits `offset` px below its top edge.
 */
export const scrollToTarget = (container: AnchorContainer, target: HTMLElement, offset: number, behavior: ScrollBehavior) => {
  const targetTop = target.getBoundingClientRect().top;
  const top = isWindow(container) ? targetTop + container.scrollY - offset : targetTop - container.getBoundingClientRect().top + container.scrollTop - offset;
  if (typeof container.scrollTo === 'function') {
    container.scrollTo({ top: Math.max(0, top), behavior });
  }
};

/**
 * Moves focus to the section so the next Tab continues from it, as a native
 * fragment jump does. A section that is not focusable gets `tabindex="-1"`.
 */
export const focusTarget = (target: HTMLElement) => {
  if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) {
    target.setAttribute('tabindex', '-1');
  }
  target.focus({ preventScroll: true });
};

export const prefersReducedMotion = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
