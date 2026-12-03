import { useCallback, useEffect, useMemo, useRef, type ElementType } from 'react';
import { useControlledState } from '@/hooks';
import { useOptionalFieldContext } from '../Field/hooks';
import { OtpInputContext } from './hooks';
import type { OtpInputContextValue, OtpInputProps, OtpInputType } from './types';

const PATTERNS: Record<OtpInputType, RegExp> = {
  numeric: /^[0-9]$/,
  alphanumeric: /^[A-Za-z0-9]$/,
  alphabetic: /^[A-Za-z]$/,
};

const defaultSlotLabel = (index: number, length: number): string => `Character ${index + 1} of ${length}`;

/** Keeps the accepted characters of `text`, at most `length` of them. */
const sanitize = (text: string, type: OtpInputType, length: number): string =>
  Array.from(text)
    .filter(character => PATTERNS[type].test(character))
    .join('')
    .slice(0, length);

/**
 * A one-time-code field split into one box per character (renders
 * `role="group"` around `length` `<input>` boxes).
 *
 * The value is one contiguous string: focus never rests on a box past the first
 * empty one. Typing an accepted character fills the focused box and moves on;
 * Backspace removes the focused character (or, on an empty box, the previous
 * one) and later characters shift left; Delete removes the focused character
 * without moving; ArrowLeft / ArrowRight / Home / End move between boxes.
 * Paste and multi-character input (SMS autofill into the first box, which
 * carries `autocomplete="one-time-code"`) fill from the focused box; a paste of
 * `length` accepted characters replaces the whole value.
 */
export const OtpInput = <T extends ElementType = 'div'>({
  ref,
  as,
  value: controlledValue,
  defaultValue,
  onValueChange,
  onValueComplete,
  length = 6,
  type = 'numeric',
  obscure = false,
  placeholder,
  autoFocus = false,
  name,
  form,
  invalid,
  disabled,
  required,
  readOnly,
  getSlotLabel = defaultSlotLabel,
  children,
  ...rest
}: OtpInputProps<T>) => {
  const Component = as || 'div';
  const fieldCtx = useOptionalFieldContext();

  const resolvedInvalid = invalid ?? fieldCtx?.invalid ?? false;
  const resolvedDisabled = disabled ?? fieldCtx?.disabled ?? false;
  const resolvedRequired = required ?? fieldCtx?.required ?? false;
  const resolvedReadOnly = readOnly ?? fieldCtx?.readOnly ?? false;

  const [rawValue, setValue] = useControlledState<string>(
    controlledValue === undefined ? undefined : sanitize(controlledValue, type, length),
    sanitize(defaultValue ?? '', type, length),
    onValueChange,
  );
  const value = rawValue ?? '';

  // Focus moves right after a change, before React re-renders with the new
  // value, so the boxes read the value through a ref that `commit` updates
  // synchronously. Every render resets it to what was actually rendered, which
  // also undoes a change a controlled parent refused.
  const valueRef = useRef(value);
  valueRef.current = value;

  const slotElements = useRef<(HTMLElement | null)[]>([]);

  const setSlotElement = useCallback((index: number, element: HTMLElement | null) => {
    slotElements.current[index] = element;
  }, []);

  const getReachableIndex = useCallback(() => Math.min(valueRef.current.length, length - 1), [length]);

  const focusSlot = useCallback(
    (index: number) => {
      const target = Math.max(0, Math.min(index, getReachableIndex()));
      const element = slotElements.current[target];
      if (!element) return;
      element.focus();
      if (element instanceof HTMLInputElement) element.select();
    },
    [getReachableIndex],
  );

  // `onValueComplete` waits for the render that shows the full code, so a
  // handler that submits the form reads the new value from the hidden input.
  // A controlled parent that refuses the change never renders it, and the
  // callback does not fire.
  const pendingCompleteRef = useRef<string | null>(null);

  const commit = useCallback(
    (next: string, focusIndex: number) => {
      const previous = valueRef.current;
      if (next !== previous) {
        valueRef.current = next;
        pendingCompleteRef.current = next.length === length ? next : null;
        setValue(next);
      }
      focusSlot(focusIndex);
    },
    [focusSlot, length, setValue],
  );

  useEffect(() => {
    if (pendingCompleteRef.current === null || pendingCompleteRef.current !== value) return;
    pendingCompleteRef.current = null;
    onValueComplete?.(value);
  }, [value, onValueComplete]);

  const typeCharacter = useCallback(
    (index: number, character: string) => {
      if (!PATTERNS[type].test(character)) return;
      const current = valueRef.current;
      commit(current.slice(0, index) + character + current.slice(index + 1), index + 1);
    },
    [commit, type],
  );

  const insertText = useCallback(
    (index: number, text: string) => {
      const characters = sanitize(text, type, length);
      if (!characters) return;
      const current = valueRef.current;
      if (characters.length === length) {
        commit(characters, length - 1);
        return;
      }
      const start = Math.min(index, current.length);
      const next = (current.slice(0, start) + characters + current.slice(start + characters.length)).slice(0, length);
      commit(next, start + characters.length);
    },
    [commit, length, type],
  );

  const removeAt = useCallback(
    (index: number, focusIndex: number) => {
      const current = valueRef.current;
      commit(current.slice(0, index) + current.slice(index + 1), focusIndex);
    },
    [commit],
  );

  useEffect(() => {
    if (!autoFocus) return;
    slotElements.current[0]?.focus();
    // Mount only: re-running when autoFocus flips would steal focus mid-form.
  }, []);

  const contextValue = useMemo<OtpInputContextValue>(
    () => ({
      value,
      length,
      type,
      obscure,
      placeholder,
      invalid: resolvedInvalid,
      disabled: resolvedDisabled,
      required: resolvedRequired,
      readOnly: resolvedReadOnly,
      firstSlotId: fieldCtx?.fieldId,
      describedBy: fieldCtx ? (resolvedInvalid ? fieldCtx.errorId : fieldCtx.descriptionId) : undefined,
      getSlotLabel,
      setSlotElement,
      focusSlot,
      getReachableIndex,
      typeCharacter,
      insertText,
      removeAt,
    }),
    [
      value,
      length,
      type,
      obscure,
      placeholder,
      resolvedInvalid,
      resolvedDisabled,
      resolvedRequired,
      resolvedReadOnly,
      fieldCtx,
      getSlotLabel,
      setSlotElement,
      focusSlot,
      getReachableIndex,
      typeCharacter,
      insertText,
      removeAt,
    ],
  );

  const labelledBy = rest['aria-label'] === undefined && rest['aria-labelledby'] === undefined ? fieldCtx?.labelId : undefined;

  return (
    <OtpInputContext.Provider value={contextValue}>
      <Component
        role="group"
        aria-labelledby={labelledBy}
        {...rest}
        ref={ref}
        data-invalid={resolvedInvalid ? '' : undefined}
        data-disabled={resolvedDisabled ? '' : undefined}
        data-readonly={resolvedReadOnly ? '' : undefined}
        data-complete={value.length === length ? '' : undefined}
      >
        {children}
        {name !== undefined && <input type="hidden" name={name} form={form} value={value} disabled={resolvedDisabled} />}
      </Component>
    </OtpInputContext.Provider>
  );
};

OtpInput.displayName = 'OtpInput';
