import { createComponentBase } from '../../core';

import type { StepperDescriptionProps, StepperItemProps, StepperItemSlot, StepperProps, StepperTitleProps } from './types';

// @archetype inherited — wraps SparStepper. Spar owns the active-step state
// (controlled/uncontrolled), the step registry, linear selection gating and
// arrow-key focus movement; the wrapper adds the `tk-*` classes, the data-*
// styling hooks and the visual props.
//
// One-off data-* justification (data-attribute-vocabulary.md rule 10):
// - `data-linear` / `data-reverse` (Semantic, root): presence flags for the
//   linear-progression and flipped-layout treatments, consumed by the recipe.
export const StepperBase = createComponentBase<StepperProps, 'root'>({
  name: 'Stepper',
  slots: ['root'] as const,
  classes: { root: 'tk-stepper' },
});

// @archetype inherited — root wraps SparStepperItem, `trigger` wraps
// SparStepperTrigger (Spar owns the press, aria-current / aria-disabled,
// aria-describedby and the tab order). The <li> is the position anchor for
// the rail. `rail`, `indicator` and `content` are react-enhancement:
// decorative / layout slots with no upstream part (`rail` and `indicator` are
// aria-hidden); the indicator's default glyph is status-driven and the empty
// basic-mode indicator is painted by the recipe.
export const StepperItemBase = createComponentBase<StepperItemProps, StepperItemSlot>({
  name: 'StepperItem',
  slots: ['root', 'trigger', 'rail', 'indicator', 'content'] as const,
  classes: {
    root: 'tk-stepper-item',
    trigger: 'tk-stepper-trigger',
    rail: 'tk-stepper-rail',
    indicator: 'tk-stepper-indicator',
    content: 'tk-stepper-content',
  },
});

// @archetype react-enhancement — no upstream part; canonical step title node.
export const StepperTitleBase = createComponentBase<StepperTitleProps, 'root'>({
  name: 'StepperTitle',
  slots: ['root'] as const,
  classes: { root: 'tk-stepper-title' },
});

// @archetype inherited — wraps SparStepperDescription (id registration with
// the trigger's aria-describedby, aria-hidden).
export const StepperDescriptionBase = createComponentBase<StepperDescriptionProps, 'root'>({
  name: 'StepperDescription',
  slots: ['root'] as const,
  classes: { root: 'tk-stepper-description' },
});
