import { useCallback, useEffect, useMemo, useState, type ElementType } from 'react';
import { StepperItemContext, useStepperContext, useStepperItemIndex } from './hooks';
import type { StepperItemContextValue, StepperItemProps } from './types';

/**
 * One step. Takes its index from its position among the root's children and
 * provides the step's state to `Stepper.Trigger` and `Stepper.Description`.
 */
export const StepperItem = <T extends ElementType = 'li'>({ error = false, disabled = false, isClickable = true, as, children, ...props }: StepperItemProps<T>) => {
  const Component = as || 'li';
  const { getStepState, registerStep } = useStepperContext();
  const index = useStepperItemIndex();

  useEffect(() => registerStep(index, { error, disabled, isClickable }), [registerStep, index, error, disabled, isClickable]);

  const { status, isActive, isSelectable } = getStepState(index, { error, disabled, isClickable });

  // Set by Stepper.Description, so the trigger only references an id that
  // exists: a dangling `aria-describedby` is invalid ARIA.
  const [descriptionId, setDescriptionId] = useState<string>();
  const registerDescription = useCallback((id: string) => {
    setDescriptionId(id);
    return () => {
      setDescriptionId(current => (current === id ? undefined : current));
    };
  }, []);

  const itemContextValue = useMemo<StepperItemContextValue>(
    () => ({ index, status, isActive, isSelectable, error, disabled, isClickable, descriptionId, registerDescription }),
    [index, status, isActive, isSelectable, error, disabled, isClickable, descriptionId, registerDescription],
  );

  return (
    <StepperItemContext.Provider value={itemContextValue}>
      <Component {...props}>{children}</Component>
    </StepperItemContext.Provider>
  );
};
