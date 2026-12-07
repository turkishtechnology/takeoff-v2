import type { ElementType } from 'react';
import { InfoIconFilledRounded } from '@takeoff-icons/react/info';
import { FieldDescription as SparFieldDescription } from '@turkish-technology/spar';

import { useSlots, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { FieldDescriptionBase } from './base';
import type { FieldDescriptionProps } from './types';

export const FieldDescription = <T extends ElementType = 'div'>(props: FieldDescriptionProps<T>) => {
  const theme = useComponentTheme('FieldDescription');
  const slot = useSlots(FieldDescriptionBase, theme, props);

  const { rootAttrs, rest } = composeRootAttrs(FieldDescriptionBase, props as FieldDescriptionProps<'div'>, theme);

  const { children, ref, ...spar } = rest;

  // The leading info icon is a wrapper-owned convention matching the design
  // system's helper-text anatomy, so it is auto-rendered (decorative, hidden
  // from assistive tech) ahead of the description text. It is gated on having
  // content so an empty/childless description doesn't paint a stray icon.
  const iconAttrs = slot('icon');

  const hasContent = isRenderableNode(children);

  return (
    <SparFieldDescription {...spar} ref={ref} {...rootAttrs}>
      {hasContent && (
        <span {...iconAttrs} aria-hidden="true">
          <InfoIconFilledRounded />
        </span>
      )}
      {children}
    </SparFieldDescription>
  );
};

FieldDescription.displayName = 'Field.Description';
