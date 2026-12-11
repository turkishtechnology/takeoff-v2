---
'@takeoff-ui/react-spar': minor
---

Add an optional `dir` prop (`'ltr' | 'rtl'`) to `TakeoffSparProvider`. When set,
the top-level provider writes it to `<html dir>` (restored on unmount, like
`lang`), so portalled content inherits the direction. Without the prop nothing
changes: the document's direction is left untouched.
