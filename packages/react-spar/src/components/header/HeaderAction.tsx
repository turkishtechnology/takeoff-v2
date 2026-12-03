import type { ElementType } from 'react';
import { Button as SparButton, type ButtonProps as SparButtonProps } from '@turkish-technology/spar';

import { buildSlotAttrs, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { HeaderActionBase } from './base';
import { useHeaderOwnContext } from './context';
import { DEFAULT_ACTION_VARIANT } from './defaults';
import type { HeaderActionProps, HeaderActionSlot } from './types';

export const HeaderAction = <T extends ElementType = 'button'>(props: HeaderActionProps<T>) => {
  const theme = useComponentTheme('HeaderAction');
  useHeaderOwnContext('Header.Action');

  const { rootAttrs, rest } = composeRootAttrs<HeaderActionProps, HeaderActionSlot>(HeaderActionBase, props as HeaderActionProps<'button'>, theme, {
    stateAttrs: ({ variant = DEFAULT_ACTION_VARIANT, rounded }) => ({
      'data-variant': variant,
      'data-rounded': rounded ? '' : undefined,
    }),
  });
  const { variant: _variant, rounded: _rounded, indicator = false, children, ref, ...sparProps } = rest;

  const indicatorSlotAttrs = buildSlotAttrs(HeaderActionBase.getSlotProps('indicator'), 'indicator' as HeaderActionSlot, {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  });

  return (
    <SparButton {...(sparProps as unknown as SparButtonProps)} ref={ref} {...rootAttrs}>
      {children}
      {indicator && <span {...indicatorSlotAttrs} aria-hidden="true" />}
    </SparButton>
  );
};

HeaderAction.displayName = 'Header.Action';
