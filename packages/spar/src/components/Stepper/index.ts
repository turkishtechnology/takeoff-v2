import { Stepper as StepperRoot } from './Stepper';
import { StepperItem } from './StepperItem';
import { StepperTrigger } from './StepperTrigger';
import { StepperDescription } from './StepperDescription';
export { useStepperContext, useStepperItemContext, useStepperItemIndex } from './hooks';

const Stepper = StepperRoot as typeof StepperRoot & {
  Root: typeof StepperRoot;
  Item: typeof StepperItem;
  Trigger: typeof StepperTrigger;
  Description: typeof StepperDescription;
};

Stepper.Root = StepperRoot;
Stepper.Item = StepperItem;
Stepper.Trigger = StepperTrigger;
Stepper.Description = StepperDescription;

export { Stepper, StepperRoot, StepperItem, StepperTrigger, StepperDescription };

export type {
  StepperProps,
  StepperOwnProps,
  StepperItemProps,
  StepperItemOwnProps,
  StepperTriggerProps,
  StepperDescriptionProps,
  StepperStepStatus,
  StepperStepClickDetail,
  StepperStepMeta,
  StepperStepState,
  StepperContextValue,
  StepperItemContextValue,
} from './types';
