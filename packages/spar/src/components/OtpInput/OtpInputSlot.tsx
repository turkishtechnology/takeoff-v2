import { useCallback, type ChangeEvent, type ClipboardEvent, type ElementType, type FocusEvent, type KeyboardEvent } from 'react';
import { toLtrArrowKey } from '@/utils';
import { useOtpInputContext } from './hooks';
import type { OtpInputSlotProps } from './types';

/**
 * One box of an OtpInput (renders an `<input>`).
 *
 * Consumer `onKeyDown` / `onChange` / `onPaste` / `onFocus` handlers run first;
 * calling `event.preventDefault()` in `onKeyDown` or `onPaste` vetoes the
 * built-in handling for that event.
 */
export const OtpInputSlot = <T extends ElementType = 'input'>({ ref, as, index, onKeyDown, onChange, onPaste, onFocus, ...rest }: OtpInputSlotProps<T>) => {
  const Component = as || 'input';
  const context = useOtpInputContext();
  const { value, length, setSlotElement, focusSlot, getReachableIndex, typeCharacter, insertText, removeAt, readOnly } = context;

  const mergedRef = useCallback(
    (element: HTMLInputElement | null) => {
      setSlotElement(index, element);
      if (typeof ref === 'function') ref(element);
      else if (ref) (ref as { current: HTMLInputElement | null }).current = element;
    },
    [index, ref, setSlotElement],
  );

  const character = value[index] ?? '';

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    onFocus?.(event);
    if (index > getReachableIndex()) {
      focusSlot(getReachableIndex());
      return;
    }
    event.currentTarget.select();
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    if (readOnly) return;
    const text = event.currentTarget.value;
    if (text === '') {
      // A mobile keyboard's delete reaches here instead of `onKeyDown`.
      if (character) removeAt(index, index);
      return;
    }
    // One character replaced the empty box, or the old character plus the new
    // one (the caret sat on either side of it). Anything longer is a paste or
    // an SMS autofill.
    if (text.length === 1) {
      typeCharacter(index, text);
    } else if (text.length === 2 && character) {
      typeCharacter(index, text[0] === character ? text[1]! : text[0]!);
    } else {
      insertText(index, text);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    onPaste?.(event);
    if (event.defaultPrevented) return;
    event.preventDefault();
    if (readOnly) return;
    insertText(index, event.clipboardData.getData('text'));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    // The boxes follow the text direction, so the horizontal arrows do too.
    switch (toLtrArrowKey(event.key, event.currentTarget)) {
      case 'Backspace':
        event.preventDefault();
        if (readOnly) return;
        if (character) removeAt(index, index);
        else if (index > 0) removeAt(index - 1, index - 1);
        return;
      case 'Delete':
        event.preventDefault();
        if (readOnly || !character) return;
        removeAt(index, index);
        return;
      case 'ArrowLeft':
        event.preventDefault();
        focusSlot(index - 1);
        return;
      case 'ArrowRight':
        event.preventDefault();
        focusSlot(index + 1);
        return;
      case 'Home':
        event.preventDefault();
        focusSlot(0);
        return;
      case 'End':
        event.preventDefault();
        focusSlot(length - 1);
        return;
      default:
        // Typing the character a box already holds produces no change event,
        // so it would not move on. Move on here instead.
        if (!readOnly && event.key === character && !event.metaKey && !event.ctrlKey && !event.altKey) {
          event.preventDefault();
          focusSlot(index + 1);
        }
    }
  };

  return (
    <Component
      id={index === 0 ? context.firstSlotId : undefined}
      type={context.obscure ? 'password' : 'text'}
      inputMode={context.type === 'numeric' ? 'numeric' : 'text'}
      autoComplete={index === 0 ? 'one-time-code' : 'off'}
      autoCapitalize="off"
      autoCorrect="off"
      spellCheck={false}
      aria-label={context.getSlotLabel(index, length)}
      aria-describedby={context.describedBy}
      aria-invalid={context.invalid || undefined}
      aria-required={context.required || undefined}
      placeholder={context.placeholder}
      {...rest}
      ref={mergedRef}
      value={character}
      disabled={context.disabled}
      readOnly={readOnly}
      onFocus={handleFocus}
      onChange={handleChange}
      onPaste={handlePaste}
      onKeyDown={handleKeyDown}
      data-filled={character ? '' : undefined}
    />
  );
};

OtpInputSlot.displayName = 'OtpInputSlot';
