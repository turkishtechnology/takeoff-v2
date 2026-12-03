import { createSafeContext } from '../../hooks';

import type { OtpInputSize } from './types';

export interface OtpInputContextValue {
  size: OtpInputSize;
}

export const [OtpInputProvider, useOtpInputOwnContext] = createSafeContext<OtpInputContextValue>('OtpInputProvider');
