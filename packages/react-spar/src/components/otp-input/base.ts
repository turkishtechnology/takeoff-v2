import { createComponentBase } from '../../core';

import type { OtpInputGroupProps, OtpInputProps, OtpInputSeparatorProps, OtpInputSlotProps } from './types';

// @archetype inherited — wraps Spar's OtpInput (the role="group" div). Spar
// owns the value, keyboard, paste and Field wiring and emits `data-invalid` /
// `data-disabled` / `data-readonly` / `data-complete`; the wrapper adds
// `data-size`.
export const OtpInputBase = createComponentBase<OtpInputProps, 'root'>({
  name: 'OtpInput',
  slots: ['root'] as const,
  classes: { root: 'tk-otp-input' },
});

// @archetype react-enhancement — Spar has no group part; a visual cluster of
// boxes the consumer places to split a code (e.g. 3 + 3).
export const OtpInputGroupBase = createComponentBase<OtpInputGroupProps, 'root'>({
  name: 'OtpInputGroup',
  slots: ['root'] as const,
  classes: { root: 'tk-otp-input-group' },
});

// @archetype inherited — wraps SparOtpInputSlot (one `<input>` box; Spar emits
// `data-filled`).
export const OtpInputSlotBase = createComponentBase<OtpInputSlotProps, 'root'>({
  name: 'OtpInputSlot',
  slots: ['root'] as const,
  classes: { root: 'tk-otp-input-slot' },
});

// @archetype react-enhancement — Spar has no separator part; an `aria-hidden`
// mark between groups. Without children the recipe draws a dash.
export const OtpInputSeparatorBase = createComponentBase<OtpInputSeparatorProps, 'root'>({
  name: 'OtpInputSeparator',
  slots: ['root'] as const,
  classes: { root: 'tk-otp-input-separator' },
});
