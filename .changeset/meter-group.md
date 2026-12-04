---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
---

Add `MeterGroup`, several values as coloured segments of one rail, following the
Takeoff Figma design. Pass a `value` array of `{ label, value, color?, icon? }`
and compose `MeterGroup.Rail` with `MeterGroup.Legend` or `MeterGroup.Cards`
before or after it; `orientation` (`horizontal` | `vertical`) and `size`
(`small` | `base` | `large`) set the layout and rail thickness. Each segment is
a `role="meter"`. `MeterGroup.Legend` and `MeterGroup.LegendItem` also render on
their own.

`@takeoff-design/tokens` ships the `tk-meter-group-*` recipe.
