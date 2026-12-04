import { useCallback, useId, useMemo, useRef, useState, type ElementType } from 'react';
import { useControlledState, useItemRegistry } from '../../hooks';
import { useOptionalFieldContext } from '../Field/hooks';
import { ListboxContext } from './hooks';
import { toSelectedValues } from './utils';
import type { ListboxContextValue, ListboxItemEntry, ListboxProps, ListboxValue } from './types';

/**
 * Root of a listbox: an always-visible list of selectable options. Owns the
 * selection (single or `multiple`, controlled or uncontrolled), the option
 * the keyboard is on and the ids the parts wire together. The
 * `role="listbox"` element is `ListboxContent`.
 *
 * Inside a `<Field>` it inherits `invalid` / `disabled` / `required` and the
 * Field's label, description and error ids; direct props win.
 */
export const Listbox = <T extends ElementType = 'div'>({
  as,
  children,
  id: providedId,
  multiple = false,
  value: valueProp,
  defaultValue,
  onValueChange,
  disabled,
  invalid,
  required,
  name,
  ...props
}: ListboxProps<T>) => {
  const Component = as || 'div';
  const fieldCtx = useOptionalFieldContext();
  const resolvedDisabled = disabled ?? fieldCtx?.disabled ?? false;
  const resolvedInvalid = invalid ?? fieldCtx?.invalid ?? false;
  const resolvedRequired = required ?? fieldCtx?.required ?? false;

  const generatedId = useId();
  const baseId = providedId ?? generatedId;
  const listboxId = `${baseId}-listbox`;
  const labelId = `${baseId}-label`;

  const [currentValue, setValue] = useControlledState<ListboxValue>(valueProp, defaultValue ?? (multiple ? [] : ''), onValueChange);
  const selectedValues = useMemo(() => toSelectedValues(currentValue), [currentValue]);
  const value = currentValue ?? (multiple ? [] : '');

  const [highlightedValue, setHighlightedValue] = useState<string | null>(null);
  const [hasLabel, setHasLabel] = useState(false);

  const { items, registerItem: register, unregisterItem: unregister, getItemIds } = useItemRegistry<HTMLElement>();
  const textValues = useRef(new Map<string, string | undefined>());

  const registerItem = useCallback(
    (itemValue: string, node: HTMLElement, textValue: string | undefined) => {
      textValues.current.set(itemValue, textValue);
      register(itemValue, node);
    },
    [register],
  );

  const unregisterItem = useCallback(
    (itemValue: string) => {
      textValues.current.delete(itemValue);
      unregister(itemValue);
    },
    [unregister],
  );

  // Rebuilt whenever the registry changes; an option re-registers when its
  // `disabled` or `textValue` changes, so both are read fresh here.
  const getItems = useCallback(
    (): ListboxItemEntry[] =>
      getItemIds().map(itemValue => {
        const node = items.get(itemValue)!;
        return {
          value: itemValue,
          node,
          textValue: textValues.current.get(itemValue) ?? node.textContent ?? '',
          disabled: node.getAttribute('aria-disabled') === 'true',
        };
      }),
    [getItemIds, items],
  );

  const isSelected = useCallback((itemValue: string) => selectedValues.includes(itemValue), [selectedValues]);

  const selectItem = useCallback(
    (itemValue: string) => {
      if (resolvedDisabled) return;
      if (multiple) {
        setValue(selectedValues.includes(itemValue) ? selectedValues.filter(v => v !== itemValue) : [...selectedValues, itemValue]);
      } else if (value !== itemValue) {
        setValue(itemValue);
      }
    },
    [resolvedDisabled, multiple, selectedValues, value, setValue],
  );

  const getOptionId = useCallback((itemValue: string) => `${baseId}-option-${encodeURIComponent(itemValue)}`, [baseId]);

  const fieldDescribedBy = fieldCtx ? (resolvedInvalid ? fieldCtx.errorId : fieldCtx.descriptionId) : undefined;

  const contextValue = useMemo<ListboxContextValue>(
    () => ({
      value,
      selectedValues,
      multiple,
      isSelected,
      selectItem,
      highlightedValue,
      setHighlightedValue,
      disabled: resolvedDisabled,
      invalid: resolvedInvalid,
      required: resolvedRequired,
      listboxId,
      getOptionId,
      labelId,
      hasLabel,
      setHasLabel,
      fieldLabelId: fieldCtx?.labelId,
      fieldDescribedBy,
      registerItem,
      unregisterItem,
      getItems,
    }),
    [
      value,
      selectedValues,
      multiple,
      isSelected,
      selectItem,
      highlightedValue,
      resolvedDisabled,
      resolvedInvalid,
      resolvedRequired,
      listboxId,
      getOptionId,
      labelId,
      hasLabel,
      fieldCtx?.labelId,
      fieldDescribedBy,
      registerItem,
      unregisterItem,
      getItems,
    ],
  );

  return (
    <ListboxContext.Provider value={contextValue}>
      <Component
        {...props}
        id={providedId}
        data-disabled={resolvedDisabled ? '' : undefined}
        data-invalid={resolvedInvalid ? '' : undefined}
        data-required={resolvedRequired ? '' : undefined}
      >
        {children}
        {name && selectedValues.map(selected => <input key={selected} type="hidden" name={name} value={selected} disabled={resolvedDisabled} />)}
      </Component>
    </ListboxContext.Provider>
  );
};

Listbox.displayName = 'Listbox';
