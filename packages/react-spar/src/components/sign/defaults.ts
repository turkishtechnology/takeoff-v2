import type { ComponentType, SVGProps } from 'react';
import { AlertCircleIconFilledRounded } from '@takeoff-icons/react/alert-circle';
import { CheckCircleIconFilledRounded } from '@takeoff-icons/react/check-circle';
import { InfoIconFilledRounded } from '@takeoff-icons/react/info';
import { WarningIconFilledRounded } from '@takeoff-icons/react/warning';

import type { SignAppearance, SignSize, SignVariant } from './types';

export const DEFAULT_VARIANT: SignVariant = 'info';
export const DEFAULT_APPEARANCE: SignAppearance = 'filled';
export const DEFAULT_SIZE: SignSize = 'base';

/** Default icon per status (Figma `info` / `check_circle` / `warning` / `error`). */
export const DEFAULT_STATUS_ICONS: Partial<Record<SignVariant, ComponentType<SVGProps<SVGSVGElement>>>> = {
  info: InfoIconFilledRounded,
  success: CheckCircleIconFilledRounded,
  warning: WarningIconFilledRounded,
  danger: AlertCircleIconFilledRounded,
};
