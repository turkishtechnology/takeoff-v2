import { useSyncExternalStore } from 'react';

import { NARROW_QUERY } from './defaults';

const subscribe = (onChange: () => void) => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
  const query = window.matchMedia(NARROW_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

const getSnapshot = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(NARROW_QUERY).matches;

// The server renders the wide grid; the recipe's media query hides the inline
// sidebar on narrow screens until hydration switches it to the drawer.
const getServerSnapshot = () => false;

/** Whether the viewport is below the drawer breakpoint (a media-query subscription). */
export const useNarrowViewport = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
