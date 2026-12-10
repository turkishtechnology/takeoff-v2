import { useEffect, useLayoutEffect } from 'react';

/**
 * `useLayoutEffect` on the client so registration happens before the first
 * paint; `useEffect` on the server, where `useLayoutEffect` warns and there is
 * nothing to register.
 * @internal
 */
export const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
