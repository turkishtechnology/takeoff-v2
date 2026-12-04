import type { ElementType } from 'react';
import { clsx } from 'clsx';
import { ChevronBottomIconOutlinedRounded } from '@takeoff-icons/react/chevron-bottom';
import { DropdownMenuTrigger as SparDropdownMenuTrigger } from '@turkish-technology/spar';

import { composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';
import { ButtonBase } from '../button/base';

import { SplitButtonTriggerBase } from './base';
import { useSplitButtonOwnContext } from './context';
import type { SplitButtonTriggerProps } from './types';

export const SplitButtonTrigger = <T extends ElementType = 'button'>(props: SplitButtonTriggerProps<T>) => {
  const theme = useComponentTheme('SplitButtonTrigger');
  const group = useSplitButtonOwnContext('SplitButton.Trigger');

  // The half is drawn by the Button recipe, so it carries Button's root class
  // and visual hooks. `data-disabled` / `data-state` come from Spar.
  const { rootAttrs, rest } = composeRootAttrs(SplitButtonTriggerBase, props as SplitButtonTriggerProps<'button'>, theme, {
    stateAttrs: () => ({
      'data-variant': group.variant,
      'data-type': group.appearance,
      'data-size': group.size,
      'data-icon-only': '',
    }),
  });
  const { disabled, children, ref, ...sparProps } = rest;

  // exemption: Spar's trigger renders its own native <button> rather than
  // react-spar `Button` — `as={Button}` would make Spar treat the half as a
  // non-native element (role="button", aria-disabled instead of `disabled`).
  // Only Button's class and content slot are borrowed; no Button behavior.
  const contentAttrs = ButtonBase.getSlotProps('content');

  return (
    <SparDropdownMenuTrigger
      aria-label={group.triggerLabel}
      {...sparProps}
      {...rootAttrs}
      className={clsx(ButtonBase.classes.root, rootAttrs.className)}
      ref={ref}
      disabled={group.disabled || Boolean(disabled)}
    >
      <span {...contentAttrs} aria-hidden="true">
        {isRenderableNode(children) ? children : <ChevronBottomIconOutlinedRounded />}
      </span>
    </SparDropdownMenuTrigger>
  );
};

SplitButtonTrigger.displayName = 'SplitButton.Trigger';
