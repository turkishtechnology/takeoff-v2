---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
'@turkish-technology/spar': minor
---

Add `Listbox`, a list of options that stays on the page.

- Single or `multiple` selection, controlled (`value` / `onValueChange`) or
  uncontrolled (`defaultValue`); `invalid`, `required` and `disabled` are
  inherited from a surrounding `Field`, and `name` submits the selection.
- `Listbox.Header` with `Listbox.Subheading`, `Listbox.Title` and trailing
  content such as a `Badge`, and `Listbox.Search`; both take a band `type`
  (`basic`, `divided`, `light`, `dark`, `primary`). The search reports its text
  through `onValueChange`; the app renders the matching items.
- `Listbox.Item` with `startContent`, `description`, a check while selected,
  `variant` (`neutral`, `info`, `danger`) and `disabled`; `Listbox.Group` /
  `Listbox.GroupLabel` and `Listbox.Separator`.
- `Listbox.Empty` for an empty list, three item sizes (`small`, `base`, `large`)
  and `labels.search`.

`@turkish-technology/spar` adds the headless `Listbox` primitive: the WAI-ARIA
listbox pattern with `aria-activedescendant` focus, single and multiple
selection, typeahead, ArrowUp / ArrowDown / Home / End movement that skips
disabled options, labelled groups and form submission. `@takeoff-design/tokens`
ships the `tk-listbox` recipe.
