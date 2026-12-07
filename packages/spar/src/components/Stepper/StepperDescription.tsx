import { useEffect, useId, type ElementType } from 'react';
import { useStepperItemContext } from './hooks';
import type { StepperDescriptionProps } from './types';

/**
 * The step's description. Registers its id so the trigger references it with
 * `aria-describedby`. It is `aria-hidden`, which keeps it out of the trigger's
 * accessible name; assistive technology still reads it as the description.
 */
export const StepperDescription = <T extends ElementType = 'span'>({ as, children, id: idProp, ...props }: StepperDescriptionProps<T>) => {
  const Component = as || 'span';
  const { registerDescription } = useStepperItemContext();
  const autoId = useId();
  const id = idProp ?? autoId;

  useEffect(() => registerDescription(id), [registerDescription, id]);

  return (
    <Component {...props} id={id} aria-hidden="true">
      {children}
    </Component>
  );
};
