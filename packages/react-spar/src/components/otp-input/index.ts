import { OtpInput as OtpInputRoot } from './OtpInput';
import { OtpInputGroup } from './OtpInputGroup';
import { OtpInputSeparator } from './OtpInputSeparator';
import { OtpInputSlot } from './OtpInputSlot';

const OtpInput = Object.assign(OtpInputRoot, {
  Group: OtpInputGroup,
  Slot: OtpInputSlot,
  Separator: OtpInputSeparator,
});

export { OtpInput };

export type {
  OtpInputGroupProps,
  OtpInputGroupSlot,
  OtpInputProps,
  OtpInputSeparatorProps,
  OtpInputSeparatorSlot,
  OtpInputSize,
  OtpInputSlot,
  OtpInputSlotProps,
  OtpInputSlotSlot,
  OtpInputType,
} from './types';
