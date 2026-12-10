---
'@turkish-technology/spar': minor
'@takeoff-ui/react-spar': patch
---

Spar: add a headless `Slider` primitive (`Slider.Root`, `Slider.Track`,
`Slider.Thumb`, `useSliderContext`, and the `@turkish-technology/spar/slider`
subpath). It owns the value (single or range), step snapping, the keyboard and
pointer models, thumb crossing, `Field` wiring and the hidden form inputs.

React Spar: `Slider` now renders on the Spar primitive. Props, exports, events,
DOM, `data-*` attributes, ARIA and class names are unchanged.
