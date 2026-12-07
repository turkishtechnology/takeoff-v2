import { useId, type ElementType } from 'react';
import { ListboxItem as SparListboxItem } from '@turkish-technology/spar';
import { CheckIconOutlinedRounded } from '@takeoff-icons/react/check';

import { useSlots, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { ListboxItemBase } from './base';
import { useListboxOwnContext } from './context';
import { DEFAULT_ITEM_VARIANT } from './defaults';
import type { ListboxItemProps } from './types';

export const ListboxItem = <T extends ElementType = 'div'>(props: ListboxItemProps<T>) => {
  const theme = useComponentTheme('ListboxItem');
  const slot = useSlots(ListboxItemBase, theme, props);
  useListboxOwnContext('Listbox.Item');
  const descriptionId = `${useId()}-description`;
  const { rootAttrs, rest } = composeRootAttrs(ListboxItemBase, props as ListboxItemProps<'div'>, theme, {
    stateAttrs: ({ variant = DEFAULT_ITEM_VARIANT }) => ({ 'data-variant': variant }),
  });
  const { variant: _variant, startContent, description, children, ref, ...spar } = rest;
  const hasDescription = isRenderableNode(description);

  return (
    <SparListboxItem aria-describedby={hasDescription ? descriptionId : undefined} {...spar} ref={ref} {...rootAttrs}>
      {({ isSelected }) => (
        <>
          {isRenderableNode(startContent) && <span {...slot('startContent')}>{startContent}</span>}
          <span {...slot('text')}>
            <span {...slot('label')}>{children}</span>
            {hasDescription && (
              <span id={descriptionId} {...slot('description')}>
                {description}
              </span>
            )}
          </span>
          {isSelected && (
            <span {...slot('indicator')} aria-hidden="true">
              <CheckIconOutlinedRounded />
            </span>
          )}
        </>
      )}
    </SparListboxItem>
  );
};

ListboxItem.displayName = 'Listbox.Item';
