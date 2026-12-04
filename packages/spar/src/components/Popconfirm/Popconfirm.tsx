import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Popover } from '../Popover/Popover';
import { usePopoverContext } from '../Popover/hooks/usePopoverContext';
import { PopconfirmContext } from './hooks';
import type { PopconfirmContextValue, PopconfirmProps } from './types';

const isPromiseLike = (value: unknown): value is PromiseLike<unknown> => typeof value === 'object' && value !== null && typeof (value as PromiseLike<unknown>).then === 'function';

/** Registration counter: a part is "present" while at least one instance is mounted. */
const useRegistration = () => {
  const [count, setCount] = useState(0);
  const register = useCallback(() => {
    setCount(c => c + 1);
    return () => setCount(c => c - 1);
  }, []);
  return [count > 0, register] as const;
};

interface PopconfirmStateProps {
  baseId: string;
  onConfirm: PopconfirmProps['onConfirm'];
  onCancel: PopconfirmProps['onCancel'];
  children?: ReactNode;
}

const PopconfirmState = ({ baseId, onConfirm, onCancel, children }: PopconfirmStateProps) => {
  const { isOpen, closePopover } = usePopoverContext();
  const [isPending, setIsPending] = useState(false);
  const [hasTitle, registerTitle] = useRegistration();
  const [hasDescription, registerDescription] = useRegistration();

  // Each confirm gets a token; closing the popconfirm (or unmounting) invalidates it so a promise
  // that settles later neither closes a reopened popconfirm nor reports a stale pending state.
  const requestRef = useRef(0);
  const pendingRef = useRef(false);

  useEffect(() => {
    if (isOpen) return;
    requestRef.current += 1;
    pendingRef.current = false;
    setIsPending(false);
  }, [isOpen]);

  useEffect(
    () => () => {
      requestRef.current += 1;
    },
    [],
  );

  const confirm = useCallback(() => {
    if (pendingRef.current) return;
    const result = onConfirm?.();
    if (!isPromiseLike(result)) {
      closePopover();
      return;
    }
    const request = ++requestRef.current;
    pendingRef.current = true;
    setIsPending(true);
    const settle = (close: boolean) => {
      if (request !== requestRef.current) return;
      pendingRef.current = false;
      setIsPending(false);
      if (close) closePopover();
    };
    Promise.resolve(result).then(
      () => settle(true),
      () => settle(false),
    );
  }, [onConfirm, closePopover]);

  const cancel = useCallback(() => {
    onCancel?.();
    closePopover();
  }, [onCancel, closePopover]);

  const value = useMemo<PopconfirmContextValue>(
    () => ({
      isOpen,
      isPending,
      confirm,
      cancel,
      titleId: `${baseId}-title`,
      descriptionId: `${baseId}-description`,
      hasTitle,
      hasDescription,
      registerTitle,
      registerDescription,
    }),
    [isOpen, isPending, confirm, cancel, baseId, hasTitle, hasDescription, registerTitle, registerDescription],
  );

  return <PopconfirmContext.Provider value={value}>{children}</PopconfirmContext.Provider>;
};

/**
 * Root of a popconfirm: a non-modal Popover that asks the user to confirm an action, with
 * confirm / cancel actions and the pending state of an async `onConfirm`.
 */
export const Popconfirm = ({ id, onConfirm, onCancel, children, ...popoverProps }: PopconfirmProps) => {
  const generatedId = useId();
  const baseId = id ?? generatedId;

  return (
    <Popover id={baseId} {...popoverProps}>
      <PopconfirmState baseId={baseId} onConfirm={onConfirm} onCancel={onCancel}>
        {children}
      </PopconfirmState>
    </Popover>
  );
};

Popconfirm.displayName = 'Popconfirm';
