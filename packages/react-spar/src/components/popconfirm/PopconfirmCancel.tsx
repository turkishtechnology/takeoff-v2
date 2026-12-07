import { useCallback, type ElementType, type MouseEvent } from 'react';
import { usePopconfirmContext } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { Button } from '../button';

import { PopconfirmCancelBase } from './base';
import { usePopconfirmContentOwnContext } from './context';
import { DEFAULT_CANCEL_LABEL, DEFAULT_CANCEL_VARIANT } from './defaults';
import type { PopconfirmCancelProps, PopconfirmCancelSlot } from './types';

// Bypass (see base.ts): the Takeoff Button wired to Spar's cancel().
export const PopconfirmCancel = <T extends ElementType = 'button'>(props: PopconfirmCancelProps<T>) => {
  const theme = useComponentTheme('PopconfirmCancel');
  const { cancel, isPending } = usePopconfirmContext();
  const { variant: contentVariant } = usePopconfirmContentOwnContext();

  const { rootAttrs, rest } = composeRootAttrs<PopconfirmCancelProps, PopconfirmCancelSlot>(PopconfirmCancelBase, props as PopconfirmCancelProps<'button'>, theme);
  const { variant = DEFAULT_CANCEL_VARIANT[contentVariant], appearance = 'text', children, onClick, ref, ...buttonProps } = rest;

  // Spar's PopconfirmCancel contract: the consumer's onClick runs first and
  // `preventDefault()` vetoes the action.
  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      cancel();
    },
    [onClick, cancel],
  );

  const label = typeof children === 'function' ? children({ isPending }) : (children ?? DEFAULT_CANCEL_LABEL);

  return (
    <Button {...buttonProps} {...rootAttrs} ref={ref} variant={variant} appearance={appearance} size="small" onClick={handleClick} data-popconfirm-cancel="">
      {label}
    </Button>
  );
};

PopconfirmCancel.displayName = 'Popconfirm.Cancel';
