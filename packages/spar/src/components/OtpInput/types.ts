import type { ElementType } from 'react';
import type { PolymorphicProps } from '../../types';

/**
 * Characters an OtpInput accepts: `numeric` `[0-9]`, `alphanumeric`
 * `[A-Za-z0-9]`, `alphabetic` `[A-Za-z]`.
 */
export type OtpInputType = 'numeric' | 'alphanumeric' | 'alphabetic';

/**
 * Own props for the OtpInput root.
 *
 * When used inside a `<Field>`, the root reads the Field's `invalid`,
 * `disabled`, `required` and `readOnly` values and its label / message ids.
 * Props set directly on the root override the inherited values.
 */
export interface OtpInputOwnProps {
  /**
   * Controlled value. Always contiguous: the characters of boxes 1…n with no
   * gaps.
   */
  value?: string;

  /**
   * Uncontrolled initial value. Used only on mount.
   */
  defaultValue?: string;

  /**
   * Fired with the new value on every change.
   */
  onValueChange?: (value: string) => void;

  /**
   * Fired once each time the value reaches `length` characters.
   */
  onValueComplete?: (value: string) => void;

  /**
   * Number of characters (boxes).
   * @defaultValue 6
   */
  length?: number;

  /**
   * Characters the boxes accept. Rejected characters are dropped.
   * @defaultValue 'numeric'
   */
  type?: OtpInputType;

  /**
   * Hide the characters (`type="password"` boxes).
   * @defaultValue false
   */
  obscure?: boolean;

  /**
   * Placeholder shown in every empty box.
   */
  placeholder?: string;

  /**
   * Focus the first box on mount.
   * @defaultValue false
   */
  autoFocus?: boolean;

  /**
   * Form field name. When set, a hidden input submits the value.
   */
  name?: string;

  /**
   * The `form` the hidden input belongs to.
   */
  form?: string;

  /**
   * Validation state. When inside a Field, inherited from Field.
   */
  invalid?: boolean;

  /**
   * Disabled state. When inside a Field, inherited from Field.
   */
  disabled?: boolean;

  /**
   * Required state. When inside a Field, inherited from Field.
   */
  required?: boolean;

  /**
   * Read-only state: boxes stay focusable but cannot be edited. When inside a
   * Field, inherited from Field.
   */
  readOnly?: boolean;

  /**
   * Accessible name of each box, from its 0-based index and the length.
   * @defaultValue (index, length) => `Character ${index + 1} of ${length}`
   */
  getSlotLabel?: (index: number, length: number) => string;
}

/**
 * Props for the OtpInput root (renders `role="group"`). Outside a Field, name
 * it with `aria-label` or `aria-labelledby`.
 */
export type OtpInputProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, OtpInputOwnProps>;

/**
 * Own props for one OtpInput box.
 */
export interface OtpInputSlotOwnProps {
  /**
   * 0-based position of the box. Each index from `0` to `length - 1` should
   * be rendered once.
   */
  index: number;
}

/**
 * Props for one OtpInput box (renders an `<input>`).
 */
export type OtpInputSlotProps<T extends ElementType = 'input'> = PolymorphicProps<'input', T, OtpInputSlotOwnProps>;

/**
 * Context shared between the OtpInput root and its boxes.
 * @internal
 */
export interface OtpInputContextValue {
  /** The current value. */
  value: string;
  /** Number of boxes. */
  length: number;
  /** Accepted characters. */
  type: OtpInputType;
  obscure: boolean;
  placeholder: string | undefined;
  invalid: boolean;
  disabled: boolean;
  required: boolean;
  readOnly: boolean;
  /** Id of the first box (the Field control id inside a Field). */
  firstSlotId: string | undefined;
  /** Id the boxes are described by, inside a Field. */
  describedBy: string | undefined;
  getSlotLabel: (index: number, length: number) => string;
  /** Record a box element. */
  setSlotElement: (index: number, element: HTMLElement | null) => void;
  /** Focus a box, clamped to the reachable range, and select its character. */
  focusSlot: (index: number) => void;
  /** The last reachable index (the first empty box, or the last box). */
  getReachableIndex: () => number;
  /** Write a typed character at an index. */
  typeCharacter: (index: number, character: string) => void;
  /** Spread pasted / autofilled text from an index. */
  insertText: (index: number, text: string) => void;
  /** Remove the character at an index (later ones shift left). */
  removeAt: (index: number, focusIndex: number) => void;
}
