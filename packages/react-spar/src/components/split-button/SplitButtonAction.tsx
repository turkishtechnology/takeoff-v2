import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { Button } from '../button';

import { SplitButtonActionBase } from './base';
import { useSplitButtonOwnContext } from './context';
import type { SplitButtonActionProps } from './types';

export const SplitButtonAction = <T extends ElementType = 'button'>(props: SplitButtonActionProps<T>) => {
  const theme = useComponentTheme('SplitButtonAction');
  const group = useSplitButtonOwnContext('SplitButton.Action');

  const { rootAttrs, rest } = composeRootAttrs(SplitButtonActionBase, props as SplitButtonActionProps<'button'>, theme);
  const { disabled, children, ref, ...buttonProps } = rest;

  // The visuals are the group's: Button draws the half and emits its own
  // `data-variant` / `data-type` / `data-size` / `data-loading` hooks.
  return (
    <Button {...buttonProps} {...rootAttrs} ref={ref} variant={group.variant} appearance={group.appearance} size={group.size} disabled={group.disabled || Boolean(disabled)}>
      {children}
    </Button>
  );
};

SplitButtonAction.displayName = 'SplitButton.Action';
