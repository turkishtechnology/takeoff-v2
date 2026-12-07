---
'@takeoff-ui/react-spar': patch
---

Internal refactor: wrappers compose their slot attrs through a shared `useSlots`
hook instead of repeating `buildSlotAttrs` with the same theme/instance layers.
Rendered DOM, data attributes, slot names and the public API are unchanged.
