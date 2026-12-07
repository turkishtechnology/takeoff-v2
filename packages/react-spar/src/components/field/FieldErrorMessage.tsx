import type { ElementType } from 'react';
import { AlertCircleIconFilledRounded } from '@takeoff-icons/react/alert-circle';
import { FieldErrorMessage as SparFieldErrorMessage } from '@turkish-technology/spar';

import { useSlots, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { FieldErrorMessageBase } from './base';
import type { FieldErrorMessageProps } from './types';

export const FieldErrorMessage = <T extends ElementType = 'div'>(props: FieldErrorMessageProps<T>) => {
  const theme = useComponentTheme('FieldErrorMessage');
  const slot = useSlots(FieldErrorMessageBase, theme, props);

  const { rootAttrs, rest } = composeRootAttrs(FieldErrorMessageBase, props as FieldErrorMessageProps<'div'>, theme);

  const { children, ref, ...spar } = rest;

  // Mirrors Field.Description: a decorative leading error icon precedes the
  // message text, matching the design system's helper-text anatomy. Gated on
  // having content so an invalid field with an empty message shows no lone icon.
  const iconAttrs = slot('icon');

  const hasContent = isRenderableNode(children);

  return (
    <SparFieldErrorMessage {...spar} ref={ref} {...rootAttrs}>
      {hasContent && (
        <span {...iconAttrs} aria-hidden="true">
          <AlertCircleIconFilledRounded />
        </span>
      )}
      {children}
    </SparFieldErrorMessage>
  );
};

FieldErrorMessage.displayName = 'Field.ErrorMessage';
