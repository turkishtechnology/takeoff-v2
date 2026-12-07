---
'@turkish-technology/spar': minor
'@takeoff-ui/react-spar': patch
---

Spar now exports `useControllableState`, the controlled/uncontrolled hook whose
mode is fixed on the first render. Spar's Stepper and Slider use it, and React
Spar re-uses it instead of keeping its own copy. Spar's existing
`useControlledState` is unchanged; React Spar behavior is unchanged.
