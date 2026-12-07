import { CheckIconOutlinedRounded } from '@takeoff-icons/react/check';
import { RemoveIconOutlinedRounded } from '@takeoff-icons/react/remove';

import { useSlots } from '../../core';
import { useComponentTheme } from '../../provider';

import { CheckboxBase } from './base';
import { useCheckboxOwnContext } from './context';
import type { CheckboxIndicatorProps } from './types';

export const CheckboxIndicator = (props: CheckboxIndicatorProps) => {
  const theme = useComponentTheme('Checkbox');
  const { classNames, slotProps, checked, indeterminate } = useCheckboxOwnContext('Checkbox.Indicator');
  const { className, children, ref, ...rest } = props;

  const slot = useSlots(CheckboxBase, theme, { classNames, slotProps });
  const indicatorSlot = useSlots(CheckboxBase, theme, { classNames, slotProps }, { className, props: rest });
  const indicatorAttrs = indicatorSlot('indicator');

  // The check / dash glyph used to live in a separate `Checkbox.Icon` compound.
  // It has been folded here to mirror Radio's `Indicator` shape: a single
  // `<Checkbox.Indicator />` renders the default glyph, and consumers customize
  // it via `slotProps.icon` / `classNames.icon`, or by passing `children`
  // (ReactNode or render-prop) which replaces the inner slot entirely.
  const iconAttrs = slot('icon');

  const resolvedChildren =
    typeof children === 'function'
      ? children({ checked, indeterminate })
      : (children ?? (
          <span {...iconAttrs} aria-hidden>
            {indeterminate ? <RemoveIconOutlinedRounded /> : <CheckIconOutlinedRounded />}
          </span>
        ));

  return (
    <span {...rest} {...indicatorAttrs} ref={ref}>
      {resolvedChildren}
    </span>
  );
};

CheckboxIndicator.displayName = 'Checkbox.Indicator';
