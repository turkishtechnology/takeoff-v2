import { useCallback, type ElementType, type MouseEvent } from 'react';
import { Button } from '../Button';
import type { ButtonProps } from '../Button/types';
import { usePopconfirmContext } from './hooks';
import type { PopconfirmConfirmProps } from './types';

/**
 * Confirms: runs `onConfirm` (consumer `onClick` first; `preventDefault()` vetoes). Loading while
 * an async confirm is pending.
 */
export const PopconfirmConfirm = <T extends ElementType = 'button'>({ as, children, onClick, ref, ...props }: PopconfirmConfirmProps<T>) => {
  const { confirm, isPending } = usePopconfirmContext();

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      confirm();
    },
    [onClick, confirm],
  );

  const buttonProps = {
    ...(as && { as }),
    ...(ref && { ref }),
    'isLoading': isPending,
    'onClick': handleClick,
    'data-popconfirm-confirm': '',
    ...props,
  } as ButtonProps<T>;

  return <Button {...buttonProps}>{typeof children === 'function' ? children({ isPending }) : children}</Button>;
};

PopconfirmConfirm.displayName = 'PopconfirmConfirm';
