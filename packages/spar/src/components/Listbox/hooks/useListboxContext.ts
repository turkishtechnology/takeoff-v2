import { createContext, useContext } from 'react';
import type { ListboxContextValue, ListboxGroupContextValue } from '../types';

/**
 * Context for listbox component communication
 */
export const ListboxContext = createContext<ListboxContextValue | null>(null);

/**
 * Hook to read a listbox's selection and highlighted option (and change them)
 * from inside a `Listbox`.
 */
export const useListboxContext = () => {
  const context = useContext(ListboxContext);
  if (!context) {
    throw new Error('Listbox components must be used within a Listbox');
  }
  return context;
};

/**
 * @internal
 */
export const ListboxGroupContext = createContext<ListboxGroupContextValue | null>(null);

/**
 * @internal
 */
export const useListboxGroupContext = () => {
  const context = useContext(ListboxGroupContext);
  if (!context) {
    throw new Error('ListboxGroupLabel must be used within a ListboxGroup');
  }
  return context;
};
