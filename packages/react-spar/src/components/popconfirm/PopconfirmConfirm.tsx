import { useCallback, type ElementType, type MouseEvent } from 'react';
import { usePopconfirmContext } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { Button } from '../button';

import { PopconfirmConfirmBase } from './base';
import { usePopconfirmContentOwnContext } from './context';
import { DEFAULT_CONFIRM_LABEL, DEFAULT_CONFIRM_VARIANT } from './defaults';
import type { PopconfirmConfirmProps, PopconfirmConfirmSlot } from './types';

// Bypass (see base.ts): the Takeoff Button wired to Spar's confirm() and isPending.
export const PopconfirmConfirm = <T extends ElementType = 'button'>(props: PopconfirmConfirmProps<T>) => {
  const theme = useComponentTheme('PopconfirmConfirm');
  const { confirm, isPending } = usePopconfirmContext();
  const { variant: contentVariant } = usePopconfirmContentOwnContext();

  const { rootAttrs, rest } = composeRootAttrs<PopconfirmConfirmProps, PopconfirmConfirmSlot>(PopconfirmConfirmBase, props as PopconfirmConfirmProps<'button'>, theme);
  const { variant = DEFAULT_CONFIRM_VARIANT[contentVariant], appearance = 'filled', children, onClick, ref, ...buttonProps } = rest;

  // Spar's PopconfirmConfirm contract: the consumer's onClick runs first and
  // `preventDefault()` vetoes the action.
  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      confirm();
    },
    [onClick, confirm],
  );

  const label = typeof children === 'function' ? children({ isPending }) : (children ?? DEFAULT_CONFIRM_LABEL);

  return (
    <Button {...buttonProps} {...rootAttrs} ref={ref} variant={variant} appearance={appearance} size="small" loading={isPending} onClick={handleClick} data-popconfirm-confirm="">
      {label}
    </Button>
  );
};

PopconfirmConfirm.displayName = 'Popconfirm.Confirm';
