import type { ElementType, MouseEvent } from 'react';
import { Button } from '../Button';
import type { ButtonProps } from '../Button/types';
import { useSplitterHandleContext } from './hooks';
import type { SplitterCollapseTriggerProps } from './types';

/**
 * Button beside a `SplitterSeparator` that collapses or expands a panel next
 * to the handle. `start` collapses the previous panel, or expands a collapsed
 * next panel; `end` does the mirror. It renders nothing while it has no
 * action, carries `data-direction` and `data-action`, and stays out of the
 * tab order (`tabIndex={-1}`): Enter / Home / End on the separator do the
 * same from the keyboard. A consumer `onClick` runs first; `preventDefault()`
 * there skips the action.
 */
export const SplitterCollapseTrigger = <T extends ElementType = 'button'>({ as, direction, onClick, children, ...props }: SplitterCollapseTriggerProps<T>) => {
  const { disabled, getCollapseAction, collapse } = useSplitterHandleContext();
  const action = getCollapseAction(direction);

  if (!action) {
    return null;
  }

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) {
      collapse(direction);
    }
  };

  const buttonProps = {
    ...(as && { as }),
    'tabIndex': -1,
    ...props,
    disabled,
    'data-direction': direction,
    'data-action': action,
    'onClick': handleClick,
  } as ButtonProps<T>;

  return <Button {...buttonProps}>{typeof children === 'function' ? children({ action }) : children}</Button>;
};

SplitterCollapseTrigger.displayName = 'SplitterCollapseTrigger';
