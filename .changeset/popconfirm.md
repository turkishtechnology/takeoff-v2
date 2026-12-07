---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
'@turkish-technology/spar': minor
---

Add `Popconfirm`, a small confirmation bubble anchored to the control that
starts an action.

- Spar: new `Popconfirm` primitive (`./popconfirm` subpath) on top of `Popover`:
  a non-modal `alertdialog` labelled by `Popconfirm.Title` and described by
  `Popconfirm.Description`, `Popconfirm.Confirm` / `Popconfirm.Cancel` buttons,
  `onConfirm` / `onCancel`, and an `isPending` state while a promise returned by
  `onConfirm` settles (closes on resolve, stays open on reject).
  `usePopconfirmContext()` exposes the actions.
- React Spar: `Popconfirm` with `.Trigger`, `.Content` (`variant` `white` /
  `dark` / `info` / `success` / `warning` / `danger`, `side`, `align`), `.Icon`,
  `.Title`, `.Description`, `.Actions`, `.Cancel` / `.Confirm` (small Takeoff
  Buttons, `No` / `Yes` by default, loading while pending) and `.Arrow`.
- Tokens: `_popconfirm.scss` recipe on the `component/popconfirm.json` spacing
  tokens.
