import { useCallback, type ElementType, type MouseEvent } from 'react';
import { Button } from '../Button';
import type { ButtonProps } from '../Button/types';
import { usePopconfirmContext } from './hooks';
import type { PopconfirmCancelProps } from './types';

/**
 * Cancels: runs `onCancel` and closes (consumer `onClick` first; `preventDefault()` vetoes).
 */
export const PopconfirmCancel = <T extends ElementType = 'button'>({ as, children, onClick, ref, ...props }: PopconfirmCancelProps<T>) => {
  const { cancel, isPending } = usePopconfirmContext();

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      cancel();
    },
    [onClick, cancel],
  );

  const buttonProps = {
    ...(as && { as }),
    ...(ref && { ref }),
    'onClick': handleClick,
    'data-popconfirm-cancel': '',
    ...props,
  } as ButtonProps<T>;

  return <Button {...buttonProps}>{typeof children === 'function' ? children({ isPending }) : children}</Button>;
};

PopconfirmCancel.displayName = 'PopconfirmCancel';
