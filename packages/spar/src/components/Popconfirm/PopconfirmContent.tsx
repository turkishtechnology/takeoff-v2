import type { ElementType } from 'react';
import { PopoverContent } from '../Popover/PopoverContent';
import type { PopoverContentProps } from '../Popover/types';
import { usePopconfirmContext } from './hooks';
import type { PopconfirmContentProps } from './types';

/**
 * The confirmation panel: PopoverContent as a non-modal `alertdialog`, labelled by the title and
 * described by the description when they are rendered. Consumer `aria-*` props win.
 */
export const PopconfirmContent = <T extends ElementType = 'div'>(props: PopconfirmContentProps<T>) => {
  const { titleId, descriptionId, hasTitle, hasDescription } = usePopconfirmContext();

  const contentProps = {
    'role': 'alertdialog',
    'aria-labelledby': hasTitle ? titleId : undefined,
    'aria-describedby': hasDescription ? descriptionId : undefined,
    ...props,
  } as PopoverContentProps<T>;

  return <PopoverContent {...contentProps} />;
};

PopconfirmContent.displayName = 'PopconfirmContent';
