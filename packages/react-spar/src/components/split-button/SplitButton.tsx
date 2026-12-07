import type { ElementType } from 'react';
import { DropdownMenu as SparDropdownMenu } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { SplitButtonBase } from './base';
import { SplitButtonProvider } from './context';
import { DEFAULT_APPEARANCE, DEFAULT_SIZE, DEFAULT_TRIGGER_LABEL, DEFAULT_TYPE, DEFAULT_VARIANT } from './defaults';
import type { SplitButtonProps } from './types';

export const SplitButton = <T extends ElementType = 'div'>(props: SplitButtonProps<T>) => {
  const theme = useComponentTheme('SplitButton');

  const { rootAttrs, rest } = composeRootAttrs(SplitButtonBase, props as SplitButtonProps<'div'>, theme, {
    stateAttrs: ({ variant = DEFAULT_VARIANT, appearance = DEFAULT_APPEARANCE, size = DEFAULT_SIZE, type = DEFAULT_TYPE, disabled }) => ({
      'data-variant': variant,
      'data-appearance': appearance,
      'data-size': size,
      'data-type': type,
      'data-disabled': disabled ? '' : undefined,
    }),
  });

  const {
    as,
    variant = DEFAULT_VARIANT,
    appearance = DEFAULT_APPEARANCE,
    size = DEFAULT_SIZE,
    type: _type,
    triggerLabel,
    open,
    defaultOpen,
    onOpenChange,
    modal,
    closeOnSelect,
    disabled = false,
    children,
    ref,
    ...htmlProps
  } = rest;

  const Component = (as ?? 'div') as ElementType;

  return (
    <SplitButtonProvider value={{ variant, appearance, size, disabled, triggerLabel: triggerLabel || DEFAULT_TRIGGER_LABEL }}>
      <SparDropdownMenu open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} modal={modal} closeOnSelect={closeOnSelect} disabled={disabled}>
        <Component role="group" {...htmlProps} {...rootAttrs} ref={ref}>
          {children}
        </Component>
      </SparDropdownMenu>
    </SplitButtonProvider>
  );
};

SplitButton.displayName = 'SplitButton';
