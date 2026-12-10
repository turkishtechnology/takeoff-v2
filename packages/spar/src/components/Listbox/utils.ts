import type { ListboxValue } from './types';

/**
 * The selection as an array: `''` is no selection in single mode.
 * @internal
 */
export const toSelectedValues = (value: ListboxValue | undefined): string[] => {
  if (Array.isArray(value)) return value;
  return value ? [value] : [];
};
