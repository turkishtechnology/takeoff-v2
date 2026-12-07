import { useCallback } from 'react';
import { useStepperContext, useStepperItemContext } from './hooks';
import type { StepperTriggerProps } from './types';

/**
 * The step's button. Selects the step on press when gating allows it,
 * carries `aria-current="step"` on the active step and `aria-disabled` on
 * steps whose press cannot change the selection. A non-clickable trigger
 * leaves the tab and arrow-key order.
 *
 * `type`, `disabled`, `aria-current`, `aria-disabled`, `aria-describedby` and
 * `tabIndex` are owned by the step and cannot be overridden.
 */
export const StepperTrigger = ({ children, onClick, ref, ...props }: StepperTriggerProps) => {
  const { emitStepClick, selectStep, registerTrigger } = useStepperContext();
  const { index, status, isActive, isSelectable, disabled, isClickable, descriptionId } = useStepperItemContext();

  const setTriggerRef = useCallback(
    (element: HTMLButtonElement | null) => {
      registerTrigger(index, element);
      if (typeof ref === 'function') ref(element);
      else if (ref) ref.current = element;
    },
    [registerTrigger, index, ref],
  );

  // The active step already carries `aria-current="step"`; announcing it
  // disabled at the same time would contradict that.
  const ariaDisabled = isSelectable || isActive ? undefined : true;

  return (
    <button
      {...props}
      ref={setTriggerRef}
      type="button"
      disabled={disabled}
      onClick={event => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // The active step still emits `onStepClick` on re-press, but only
        // while it is clickable; non-clickable steps stay silent.
        if (!isSelectable && !(isActive && isClickable)) return;
        emitStepClick({ index, status });
        selectStep(index);
      }}
      aria-current={isActive ? 'step' : undefined}
      aria-disabled={ariaDisabled}
      aria-describedby={descriptionId}
      tabIndex={isClickable ? undefined : -1}
    >
      {children}
    </button>
  );
};
