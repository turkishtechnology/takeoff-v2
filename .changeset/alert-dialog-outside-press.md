---
'@turkish-technology/spar': patch
'@takeoff-ui/react-spar': patch
---

A dialog with `role="alertdialog"` no longer closes on an outside press: an
alert dialog asks for an explicit answer. `onPointerDownOutside` and
`onInteractOutside` still fire, and Escape still closes it. In a modal alert
dialog the press is cancelled, so focus stays inside the panel. Plain
`role="dialog"` is unchanged. In react-spar this applies to
`<Dialog.Panel role="alertdialog">` and `<Drawer.Panel role="alertdialog">`; the
Dialog docs gain an "Alert dialog" recipe.
