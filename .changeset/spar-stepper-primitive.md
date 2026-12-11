---
'@turkish-technology/spar': minor
'@takeoff-ui/react-spar': patch
---

Spar: add a headless `Stepper` primitive (`Stepper.Root`, `Stepper.Item`,
`Stepper.Trigger`, `Stepper.Description`, `useStepperContext`,
`useStepperItemContext`, `useStepperItemIndex`, and the
`@turkish-technology/spar/stepper` subpath). It owns the active step, linear
progression gating, step presses, `aria-current` / `aria-disabled` /
`aria-describedby`, and arrow-key focus movement between steps.

React Spar: `Stepper` now renders on the Spar primitive. Props, exports, events,
DOM, `data-*` attributes, ARIA and class names are unchanged.
