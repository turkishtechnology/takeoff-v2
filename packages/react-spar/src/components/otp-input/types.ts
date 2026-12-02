import type { ElementType, ReactNode } from 'react';
import type { OtpInputProps as SparOtpInputProps, OtpInputSlotProps as SparOtpInputSlotProps, OtpInputType, PolymorphicProps } from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';

export type { OtpInputType };

export type OtpInputSize = 'small' | 'base' | 'large';

export type OtpInputSlot = 'root';
export type OtpInputGroupSlot = 'root';
export type OtpInputSlotSlot = 'root';
export type OtpInputSeparatorSlot = 'root';

export interface OtpInputOwnProps {
  /**
   * Box size, on Input's scale.
   * @defaultValue 'base'
   */
  size?: OtpInputSize;
  /**
   * Accessible name of each box. `{index}` is the 1-based position and
   * `{length}` the box count. A blank string falls back to the default.
   * @defaultValue 'Character {index} of {length}'
   */
  slotLabel?: string;
  /**
   * Boxes and their layout. Without children the root renders `length` boxes
   * in one `OtpInput.Group`.
   */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<OtpInputSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<OtpInputSlot>;
}

export type OtpInputProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  OtpInputOwnProps &
    // Spar OtpInput value model, validation, form wiring and the states it
    // resolves through Field. `getSlotLabel` is replaced by the `slotLabel`
    // template; keyboard, paste and ARIA are Spar-owned and have no props.
    Pick<
      SparOtpInputProps,
      | 'value'
      | 'defaultValue'
      | 'onValueChange'
      | 'onValueComplete'
      | 'length'
      | 'type'
      | 'obscure'
      | 'placeholder'
      | 'autoFocus'
      | 'name'
      | 'form'
      | 'invalid'
      | 'disabled'
      | 'required'
      | 'readOnly'
    >
>;

export interface OtpInputGroupOwnProps {
  /** `OtpInput.Slot`s drawn as one joined cluster. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<OtpInputGroupSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<OtpInputGroupSlot>;
}

export type OtpInputGroupProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, OtpInputGroupOwnProps>;

export interface OtpInputSlotOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<OtpInputSlotSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<OtpInputSlotSlot>;
}

export type OtpInputSlotProps<T extends ElementType = 'input'> = PolymorphicProps<
  'input',
  T,
  OtpInputSlotOwnProps &
    // The box position. Value, type, label and states come from the root, so
    // nothing else of Spar's slot is picked.
    Pick<SparOtpInputSlotProps, 'index'>
>;

export interface OtpInputSeparatorOwnProps {
  /** Replaces the default dash. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<OtpInputSeparatorSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<OtpInputSeparatorSlot>;
}

export type OtpInputSeparatorProps<T extends ElementType = 'span'> = PolymorphicProps<'span', T, OtpInputSeparatorOwnProps>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    OtpInput: import('../../core').ComponentThemeConfig<OtpInputProps, OtpInputSlot>;
    OtpInputGroup: import('../../core').ComponentThemeConfig<OtpInputGroupProps, OtpInputGroupSlot>;
    OtpInputSlot: import('../../core').ComponentThemeConfig<OtpInputSlotProps, OtpInputSlotSlot>;
    OtpInputSeparator: import('../../core').ComponentThemeConfig<OtpInputSeparatorProps, OtpInputSeparatorSlot>;
  }
}
