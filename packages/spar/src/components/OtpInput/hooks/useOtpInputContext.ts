import { createContext, useContext } from 'react';
import type { OtpInputContextValue } from '../types';

export const OtpInputContext = createContext<OtpInputContextValue | null>(null);

/**
 * Hook to access OtpInput context. Must be used within an OtpInput.
 *
 * @throws Error if used outside of an OtpInput
 */
export const useOtpInputContext = (): OtpInputContextValue => {
  const context = useContext(OtpInputContext);
  if (!context) {
    throw new Error('OtpInputSlot must be used within an OtpInput');
  }
  return context;
};
