import { AlertCircleIconFilledRounded } from '@takeoff-icons/react/alert-circle';
import { CheckCircleIconFilledRounded } from '@takeoff-icons/react/check-circle';
import { InfoIconFilledRounded } from '@takeoff-icons/react/info';
import { WarningIconFilledRounded } from '@takeoff-icons/react/warning';
import { WarningCircleIconFilledRounded } from '@takeoff-icons/react/warning-circle';
import type { ComponentType } from 'react';

import type { ButtonVariant } from '../button/types';

import type { PopconfirmVariant } from './types';

export const DEFAULT_VARIANT: PopconfirmVariant = 'white';
export const DEFAULT_CANCEL_LABEL = 'No';
export const DEFAULT_CONFIRM_LABEL = 'Yes';

/** Default glyph per content variant (status signs match the Sign / Alert glyphs). */
export const DEFAULT_ICONS: Record<PopconfirmVariant, ComponentType> = {
  white: WarningCircleIconFilledRounded,
  dark: WarningCircleIconFilledRounded,
  info: InfoIconFilledRounded,
  success: CheckCircleIconFilledRounded,
  warning: WarningIconFilledRounded,
  danger: AlertCircleIconFilledRounded,
};

/** Figma button colours per content variant: the confirm is filled, the cancel is a text button. */
export const DEFAULT_CONFIRM_VARIANT: Record<PopconfirmVariant, ButtonVariant> = {
  white: 'primary',
  dark: 'white',
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
};

export const DEFAULT_CANCEL_VARIANT: Record<PopconfirmVariant, ButtonVariant> = {
  white: 'black',
  dark: 'white',
  info: 'black',
  success: 'black',
  warning: 'black',
  danger: 'black',
};
