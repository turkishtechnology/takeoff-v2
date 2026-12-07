import { useId, type ElementType } from 'react';
import { ListboxItem as SparListboxItem } from '@turkish-technology/spar';
import { CheckIconOutlinedRounded } from '@takeoff-icons/react/check';

import { buildSlotAttrs, composeRootAttrs, isRenderableNode } from '../../core';
import { useComponentTheme } from '../../provider';

import { ListboxItemBase } from './base';
import { useListboxOwnContext } from './context';
import { DEFAULT_ITEM_VARIANT } from './defaults';
import type { ListboxItemProps } from './types';

export const ListboxItem = <T extends ElementType = 'div'>(props: ListboxItemProps<T>) => {
  const theme = useComponentTheme('ListboxItem');
  useListboxOwnContext('Listbox.Item');
  const descriptionId = `${useId()}-description`;
  const { rootAttrs, rest } = composeRootAttrs(ListboxItemBase, props as ListboxItemProps<'div'>, theme, {
    stateAttrs: ({ variant = DEFAULT_ITEM_VARIANT }) => ({ 'data-variant': variant }),
  });
  const { variant: _variant, startContent, description, children, ref, ...spar } = rest;
  const hasDescription = isRenderableNode(description);

  const layers = {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  };

  return (
    <SparListboxItem aria-describedby={hasDescription ? descriptionId : undefined} {...spar} ref={ref} {...rootAttrs}>
      {({ isSelected }) => (
        <>
          {isRenderableNode(startContent) && <span {...buildSlotAttrs(ListboxItemBase.getSlotProps('startContent'), 'startContent', layers)}>{startContent}</span>}
          <span {...buildSlotAttrs(ListboxItemBase.getSlotProps('text'), 'text', layers)}>
            <span {...buildSlotAttrs(ListboxItemBase.getSlotProps('label'), 'label', layers)}>{children}</span>
            {hasDescription && (
              <span id={descriptionId} {...buildSlotAttrs(ListboxItemBase.getSlotProps('description'), 'description', layers)}>
                {description}
              </span>
            )}
          </span>
          {isSelected && (
            <span {...buildSlotAttrs(ListboxItemBase.getSlotProps('indicator'), 'indicator', layers)} aria-hidden="true">
              <CheckIconOutlinedRounded />
            </span>
          )}
        </>
      )}
    </SparListboxItem>
  );
};

ListboxItem.displayName = 'Listbox.Item';
