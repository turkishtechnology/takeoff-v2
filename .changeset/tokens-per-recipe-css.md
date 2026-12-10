---
'@takeoff-design/tokens': minor
---

Add one CSS file per component recipe at `css/components/<name>.css`, plus
`css/base.css` with the global custom properties the recipes read. Purely
additive: `theme.css`, `variables.css`, the SCSS outputs, the package exports
and import paths are unchanged. See the README ("Per-recipe CSS") for load
order.
