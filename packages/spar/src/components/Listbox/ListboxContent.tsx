import { useCallback, useMemo, type ElementType, type FocusEvent, type KeyboardEvent } from 'react';
import { useTypeahead } from '../../hooks';
import { useListboxContext } from './hooks';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import type { ListboxContentProps } from './types';

/**
 * The `role="listbox"` element. It is one tab stop and keeps DOM focus while
 * `aria-activedescendant` points at the highlighted option: ArrowUp / ArrowDown
 * move between enabled options (no wrap), Home / End jump to the ends, typing
 * jumps to the next option starting with the typed text, and Space / Enter
 * activate the highlighted option. Focusing the list highlights the first
 * selected option, or the first enabled one.
 */
export const ListboxContent = <T extends ElementType = 'div'>({
  as,
  children,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  onKeyDown,
  onFocus,
  ...props
}: ListboxContentProps<T>) => {
  const Component = as || 'div';
  const context = useListboxContext();
  const { getItems, highlightedValue, setHighlightedValue, selectedValues, selectItem, disabled } = context;

  const items = useMemo(() => getItems(), [getItems]);
  const enabledItems = useMemo(() => items.filter(item => !item.disabled), [items]);

  // An option that unmounts (filtered out) or becomes disabled cannot stay
  // highlighted, or `aria-activedescendant` would point at nothing.
  useIsomorphicLayoutEffect(() => {
    if (highlightedValue !== null && !enabledItems.some(item => item.value === highlightedValue)) {
      setHighlightedValue(null);
    }
  }, [enabledItems, highlightedValue, setHighlightedValue]);

  const typeaheadItems = useMemo(() => items.map(item => ({ id: item.value, textValue: item.textValue, disabled: item.disabled })), [items]);
  const { performTypeahead } = useTypeahead({ items: typeaheadItems, highlightedId: highlightedValue, onHighlight: setHighlightedValue });

  const initialHighlight = useCallback(() => (enabledItems.find(item => selectedValues.includes(item.value)) ?? enabledItems[0])?.value ?? null, [enabledItems, selectedValues]);

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event as FocusEvent<HTMLDivElement & HTMLElement>);
    // A pointer press on an option highlights it before focus lands here.
    if (event.target === event.currentTarget && highlightedValue === null) {
      setHighlightedValue(initialHighlight());
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event as KeyboardEvent<HTMLDivElement & HTMLElement>);
    if (event.defaultPrevented || disabled || event.target !== event.currentTarget) return;

    if (performTypeahead(event)) {
      event.preventDefault();
      return;
    }

    const index = enabledItems.findIndex(item => item.value === highlightedValue);
    const last = enabledItems.length - 1;
    let next: number;

    switch (event.key) {
      case 'ArrowDown':
        next = index === -1 ? 0 : Math.min(index + 1, last);
        break;
      case 'ArrowUp':
        next = index === -1 ? last : Math.max(index - 1, 0);
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = last;
        break;
      case ' ':
      case 'Enter':
        event.preventDefault();
        if (highlightedValue !== null) selectItem(highlightedValue);
        return;
      default:
        return;
    }

    event.preventDefault();
    const candidate = enabledItems[next];
    if (candidate) setHighlightedValue(candidate.value);
  };

  // A Field label, then a ListboxLabel, name the list unless the consumer
  // names it directly.
  const labelledBy = ariaLabelledBy ?? (ariaLabel ? undefined : (context.fieldLabelId ?? (context.hasLabel ? context.labelId : undefined)));
  const describedBy = [ariaDescribedBy, context.fieldDescribedBy].filter(Boolean).join(' ') || undefined;
  const activeDescendant = highlightedValue !== null ? context.getOptionId(highlightedValue) : undefined;

  return (
    <Component
      id={context.listboxId}
      {...props}
      role="listbox"
      tabIndex={disabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-multiselectable={context.multiple || undefined}
      aria-activedescendant={activeDescendant}
      aria-disabled={disabled || undefined}
      aria-invalid={context.invalid || undefined}
      aria-required={context.required || undefined}
      data-disabled={disabled ? '' : undefined}
      data-invalid={context.invalid ? '' : undefined}
      onFocus={handleFocus}
      onKeyDown={handleKeyDown}
    >
      {children}
    </Component>
  );
};

ListboxContent.displayName = 'ListboxContent';
