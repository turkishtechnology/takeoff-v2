import type { ElementType, MouseEvent } from 'react';
import { useMergedRef } from '@/hooks';
import { Button } from '../Button';
import type { ButtonProps } from '../Button/types';
import { useHeaderContext } from './hooks';
import type { HeaderMenuToggleProps } from './types';

/**
 * Button that opens and closes the header's navigation menu. Sets
 * `aria-expanded`, and `aria-controls` pointing at the `HeaderNav` while one
 * is mounted (a passed `aria-controls` wins, e.g. when the toggle drives a
 * sidebar instead). A consumer `onClick` runs first; `preventDefault()` there
 * skips the toggle.
 */
export const HeaderMenuToggle = <T extends ElementType = 'button'>({ as, 'aria-controls': ariaControls, onClick, children, ref, ...props }: HeaderMenuToggleProps<T>) => {
  const { isOpen, setOpen, navId, hasNav, toggleRef } = useHeaderContext();
  const mergedRef = useMergedRef(toggleRef, ref);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) {
      setOpen(!isOpen);
    }
  };

  const buttonProps = {
    ...(as && { as }),
    ...props,
    'ref': mergedRef,
    'aria-expanded': isOpen,
    'aria-controls': ariaControls ?? (hasNav ? navId : undefined),
    'data-state': isOpen ? 'open' : 'closed',
    'onClick': handleClick,
  } as ButtonProps<T>;

  return <Button {...buttonProps}>{typeof children === 'function' ? children({ isOpen }) : children}</Button>;
};

HeaderMenuToggle.displayName = 'HeaderMenuToggle';
