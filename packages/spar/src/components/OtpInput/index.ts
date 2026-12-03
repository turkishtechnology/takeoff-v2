import { OtpInput as OtpInputRoot } from './OtpInput';
import { OtpInputSlot } from './OtpInputSlot';
export { useOtpInputContext } from './hooks';

const OtpInput = OtpInputRoot as typeof OtpInputRoot & {
  Root: typeof OtpInputRoot;
  Slot: typeof OtpInputSlot;
};

OtpInput.Root = OtpInputRoot;
OtpInput.Slot = OtpInputSlot;

export { OtpInput, OtpInputRoot, OtpInputSlot };

export type { OtpInputProps, OtpInputSlotProps, OtpInputOwnProps, OtpInputSlotOwnProps, OtpInputType } from './types';
