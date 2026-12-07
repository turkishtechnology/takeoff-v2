import { useEffect, useLayoutEffect } from 'react';
import type { ListboxValue } from './types';

/**
 * `useLayoutEffect` on the client so parts register before paint;
 * `useEffect` on the server, where there is nothing to register.
 * @internal
 */
export const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * The selection as an array: `''` is no selection in single mode.
 * @internal
 */
export const toSelectedValues = (value: ListboxValue | undefined): string[] => {
  if (Array.isArray(value)) return value;
  return value ? [value] : [];
};
