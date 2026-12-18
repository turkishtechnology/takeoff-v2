# v1 component map

The v1 export list is from
`takeoff-ui/packages/react/lib/components/stencil-generated/components.ts`. The
v2 target is a route, not an API description: open the target skill before
writing code.

## Direct mappings

| v1 export       | v2 target     | Migration note                                                                                                                        |
| --------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `TkButton`      | `Button`      | Rename props; `label` becomes children.                                                                                               |
| `TkAlert`       | `Alert`       | Check v2 variant and children API.                                                                                                    |
| `TkBadge`       | `Badge`       | Check v2 content and variant API.                                                                                                     |
| `TkCheckbox`    | `Checkbox`    | Controlled value/event API changes.                                                                                                   |
| `TkChips`       | `Chip`        | Singular target; map each chip to children.                                                                                           |
| `TkColorPicker` | `ColorPicker` | `presets` → `swatches`, `showAlphaSlider` → `alpha`, `rgba` format → `rgb`; `tk-change` → `onValueChangeEnd`. No header/footer slots. |
| `TkDivider`     | `Divider`     | Check orientation and label slots.                                                                                                    |
| `TkInput`       | `Input`       | Use the v2 value callback directly.                                                                                                   |
| `TkEditor`      | `Editor`      | Use `value` (HTML) and `onChange(html)`; toolbar and source mode are built in.                                                        |
| `TkTextarea`    | `Input`       | Render `Input.Field as="textarea"`; pass `rows` and native textarea attributes.                                                       |
| `TkRating`      | `Rating`      | `maxRating` → `max`; `tk-change` → `onValueChange`.                                                                                   |
| `TkSlider`      | `Slider`      | Check single vs range value shape.                                                                                                    |
| `TkSpinner`     | `Spinner`     | Check size and label API.                                                                                                             |
| `TkToggle`      | `Switch`      | v1 toggle maps to the v2 switch control.                                                                                              |

## Compound rewrites

| v1 export(s)                                         | v2 target           | Structural change                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TkAccordion`, `TkAccordionItem`                     | `Accordion`         | `items` and labels become compound children.                                                                                                                                                                                                                                                                                                                                                                                                 |
| `TkAvatar`, `TkAvatarGroup`                          | `Avatar`            | `image`/`label`/`badge` become parts; see the skill.                                                                                                                                                                                                                                                                                                                                                                                         |
| `TkBreadcrumb`, `TkBreadcrumbItem`                   | `Breadcrumb`        | Render breadcrumb items as children.                                                                                                                                                                                                                                                                                                                                                                                                         |
| `TkCard`                                             | `Card`              | Move heading/body/footer props into parts or children.                                                                                                                                                                                                                                                                                                                                                                                       |
| `TkCarousel`                                         | `Carousel`          | Wrap each slide in `Carousel.Slide`; `circular` → `loop`, `itemsPerView` → `slidesPerView`, `show*` flags → place or omit control parts.                                                                                                                                                                                                                                                                                                     |
| `TkCurrencyInput`                                    | `CurrencyInput`     | Compose `Field` + `Suffix` + `CurrencySelect`; pass `currencies`.                                                                                                                                                                                                                                                                                                                                                                            |
| `TkDialog`                                           | `Dialog`            | Move header/footer and body content into compound parts.                                                                                                                                                                                                                                                                                                                                                                                     |
| `TkDrawer`                                           | `Drawer`            | Move title/content/actions into children.                                                                                                                                                                                                                                                                                                                                                                                                    |
| `TkDropdown`                                         | `Dropdown`          | Move menu data into trigger/content/item children.                                                                                                                                                                                                                                                                                                                                                                                           |
| `TkPagination`                                       | `Pagination`        | `currentPage` → `page`, `rowsPerPage` → `pageSize`.                                                                                                                                                                                                                                                                                                                                                                                          |
| `TkPhoneInput`                                       | `PhoneInput`        | Compose `Prefix` + `CountrySelect` + `Field`; value is E.164.                                                                                                                                                                                                                                                                                                                                                                                |
| `TkPopover`                                          | `Popover`           | Move trigger and panel content into children.                                                                                                                                                                                                                                                                                                                                                                                                |
| `TkRadio`, `TkRadioGroup`                            | `Radio`             | Use the v2 group/control composition and value callback.                                                                                                                                                                                                                                                                                                                                                                                     |
| `TkSelect`                                           | `Select`            | Replace `options` with option children.                                                                                                                                                                                                                                                                                                                                                                                                      |
| `TkStep`, `TkStepper`                                | `Stepper`           | Render step children and map active state.                                                                                                                                                                                                                                                                                                                                                                                                   |
| `TkTable`                                            | `Table`             | Replace `columns`/`data` with v2 table anatomy.                                                                                                                                                                                                                                                                                                                                                                                              |
| `TkTabs`, `TkTabsItem`                               | `Tabs`              | Render tab triggers and panels as children.                                                                                                                                                                                                                                                                                                                                                                                                  |
| `TkToggleButtonGroup`, `TkToggleButton` (in a group) | `ToggleButtonGroup` | Items become `ToggleButtonGroup.Item`; `direction` becomes `orientation`, button `type` becomes `appearance`, `icon` becomes `startContent` / `endContent`; `tk-change` becomes `onValueChange`. A second press now releases the item (`deselectable={false}` keeps Core's behavior).                                                                                                                                                        |
| `TkTimeline`, `TkTimelineItem`                       | `Timeline`          | Map `items` to `Timeline.Item` children; `alternate` becomes `placement`.                                                                                                                                                                                                                                                                                                                                                                    |
| `TkTreeView`                                         | `TreeView`          | Map `items` to nested `TreeView.Item` / `TreeView.Group` children; `branchIcon` / `leafIcon` become `TreeView.ItemIcon`; `selectable` / `value` / `tk-change` become `checkable` / `checked` / `onCheckedChange` (`selectionStrategy` → `checkStrategy`); `expandedKeys` / `tk-expand-change` become `expanded` / `onExpandedChange`; `lazy` / `tk-load` become `hasChildren` + `onLoadChildren`. `mode="stepper"` has no v2 equivalent yet. |
| `TkTooltip`                                          | `Tooltip`           | Use the v2 trigger/content composition.                                                                                                                                                                                                                                                                                                                                                                                                      |
| `TkUpload`                                           | `Upload`            | Map file handling to the v2 browse/dropzone API.                                                                                                                                                                                                                                                                                                                                                                                             |

## Special mappings

| v1 export             | v2 approach                                                                                                                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `TkIcon`              | Not a v2 component. Import the named JSX icon from `@takeoff-icons/react/<name>`.                                                                                                                                  |
| `TkDatepicker`        | Not a v2 component, by decision. Compose `Popover` + `Calendar`, with `useDatePicker` for a typable field. Read the `takeoff-datepicker` skill first; Core prop parity is not claimed. See below.                  |
| `TkToggleButton`      | Outside a group: `Button` with `pressed` / `onPressedChange` (or `defaultPressed`); switch `appearance` (e.g. `text` → `filled`) for the transparent-until-selected look. Inside a group: see `ToggleButtonGroup`. |
| `TkToggleButtonGroup` | `Button` instances with the v2 pressed state; preserve group behavior in app code.                                                                                                                                 |

`TkDatepicker` is the one special mapping that replaces a single v1 element with
a composition the consumer owns. `docs/datepicker-contract.md` records why there
is no `DatePicker` component, and the trade-off it accepts: Core's
`tk-datepicker` carries 38 props, so `dateFormat`, `headerType`,
`allowApplyButton`, `footerType`, `inline` and the whole time-picker family have
no v2 home. Budget a per-usage rewrite, not a rename, and treat a v1 date field
that depends on the time picker as still-open work rather than a finished
migration.

## v1-only gaps

`TkChart`, `TkGanttChart`, `TkOrgChart` have no shipped v2 target. See
[references/gaps.md](gaps.md) before changing them.

## v2 opportunities

`Field`, `Label`, `Progress`, `Skeleton`, and `Toast` have no v1 export. They
are migration opportunities when v1 applications contain hand-rolled labels,
loading states, progress indicators, skeletons, or notifications.

<!-- BEGIN GENERATED V2 COMPONENT COVERAGE -->

## Newly shipped v2 components

These rows are generated from `packages/react-spar/src/components/`. They have
no explicit v1 mapping yet; read the matching `takeoff-<name>` skill before
deciding whether the component is a migration target or a v2-only opportunity.

| v2 component   | v1 mapping status                                    |
| -------------- | ---------------------------------------------------- |
| `Anchor`       | No v1 mapping recorded; inspect the component skill. |
| `AppShell`     | No v1 mapping recorded; inspect the component skill. |
| `Chat`         | No v1 mapping recorded; inspect the component skill. |
| `ContextMenu`  | No v1 mapping recorded; inspect the component skill. |
| `Description`  | No v1 mapping recorded; inspect the component skill. |
| `EmptyState`   | No v1 mapping recorded; inspect the component skill. |
| `FlightLoader` | No v1 mapping recorded; inspect the component skill. |
| `GlobeSpinner` | No v1 mapping recorded; inspect the component skill. |
| `Header`       | No v1 mapping recorded; inspect the component skill. |
| `Listbox`      | No v1 mapping recorded; inspect the component skill. |
| `MegaMenu`     | No v1 mapping recorded; inspect the component skill. |
| `MeterGroup`   | No v1 mapping recorded; inspect the component skill. |
| `Onboarding`   | No v1 mapping recorded; inspect the component skill. |
| `OtpInput`     | No v1 mapping recorded; inspect the component skill. |
| `Popconfirm`   | No v1 mapping recorded; inspect the component skill. |
| `Sidebar`      | No v1 mapping recorded; inspect the component skill. |
| `Sign`         | No v1 mapping recorded; inspect the component skill. |
| `SplitButton`  | No v1 mapping recorded; inspect the component skill. |
| `Splitter`     | No v1 mapping recorded; inspect the component skill. |
| `TimePicker`   | No v1 mapping recorded; inspect the component skill. |

<!-- END GENERATED V2 COMPONENT COVERAGE -->
