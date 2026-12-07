---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
'@turkish-technology/spar': minor
---

Add `Onboarding`, a product tour: step cards that point at parts of the page
behind a dimmed overlay with a spotlight cutout, or sit centered when a step has
no target.

- `Onboarding.Step` takes a `target` (CSS selector, element, ref or function),
  `side`, `align`, `sideOffset` and `scrollIntoView`. A step without a target,
  or whose target is missing, uses the centered modal layout.
- `Onboarding.Overlay` dims the page with a rounded spotlight (`padding`,
  `radius`) and blocks clicks unless `allowTargetInteraction`.
- The card: `Onboarding.Content`, `Arrow`, `Header` (`headerType`), `Icon`,
  `Title`, `Close`, `Body`, `Media`, `Description`, `Footer` (`footerType`),
  `Actions`, `Prev` and `Next` (Takeoff Buttons; Next becomes Finish on the
  last step). `type` on the root sets the `basic` / `light` / `dark` surface.
- `Onboarding.Progress` shows the step as `text`, `slider`, `dot` or `stepper`.
- `onOpenChange(open, reason)` reports `finish`, `close`, `escape` or
  `programmatic`; `onFinish`, controlled `active`, Escape, arrow keys, a focus
  trap and focus return are built in. Strings come from `labels`.

`@turkish-technology/spar` adds the headless `Tour` primitive (also at
`@turkish-technology/spar/tour`): `Tour`, `TourStep`, `TourOverlay`,
`TourContent`, `TourTitle`, `TourDescription`, `TourNext`, `TourPrev`,
`TourClose` and `TourArrow`. `@takeoff-design/tokens` ships the
`tk-onboarding` recipe.
