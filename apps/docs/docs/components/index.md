---
title: Components
description:
  Browse the documented components available in @takeoff-ui/react-spar.
sidebar_label: Overview
slug: /components
---

# Components

Browse the shipped `@takeoff-ui/react-spar` component surface. Each reference
includes live examples, public props, compound parts, stable data attributes,
and accessibility guidance where the component owns interaction behavior.

## Actions & form controls

| Component                                                 | Use it for                                                             |
| --------------------------------------------------------- | ---------------------------------------------------------------------- |
| [Button](/docs/components/button)                         | Triggering actions with loading, toggle, and icon support.             |
| [Checkbox](/docs/components/checkbox)                     | Selecting multiple options or representing a mixed state.              |
| [ColorPicker](/docs/components/color-picker)              | Picking a color by area, sliders, typed values, or presets.            |
| [ContextMenu](/docs/components/context-menu)              | Offering actions on right-click or long-press, at the pointer.         |
| [CurrencyInput](/docs/components/currency-input)          | Entering an amount of money with its currency.                         |
| [Dropdown](/docs/components/dropdown)                     | Presenting contextual action menus from a trigger.                     |
| [Header](/docs/components/header)                         | The top app bar: brand, navigation, search and actions.                |
| [MegaMenu](/docs/components/mega-menu)                    | Site navigation whose items open large panels of grouped links.        |
| [Input](/docs/components/input)                           | Building text inputs with labels, affixes, icons, chips, and actions.  |
| [Label](/docs/components/label)                           | Labeling controls, sections, and compact metadata.                     |
| [Listbox](/docs/components/listbox)                       | Picking one or several options from a list that stays on the page.     |
| [OtpInput](/docs/components/otp-input)                    | Entering a one-time code, one box per character.                       |
| [PhoneInput](/docs/components/phone-input)                | Entering a phone number with its country.                              |
| [Radio](/docs/components/radio)                           | Choosing one option from a mutually exclusive set.                     |
| [Rating](/docs/components/rating)                         | Picking a score from a row of stars, hearts, dots or numbers.          |
| [Select](/docs/components/select)                         | Choosing from a keyboard-accessible list with typeahead.               |
| [SplitButton](/docs/components/split-button)              | A main action joined to a menu of related actions.                     |
| [Switch](/docs/components/switch)                         | Turning a single setting on or off.                                    |
| [TimePicker](/docs/components/time-picker)                | Picking an hour and a minute for a form or a filter.                   |
| [ToggleButtonGroup](/docs/components/toggle-button-group) | Switching views or toggling options from a row of buttons.             |
| [Upload](/docs/components/upload)                         | Selecting and validating files with browse, drag-and-drop, and a list. |

## Navigation & disclosure

| Component                                 | Use it for                                                    |
| ----------------------------------------- | ------------------------------------------------------------- |
| [Accordion](/docs/components/accordion)   | Organizing related details into collapsible sections.         |
| [Anchor](/docs/components/anchor)         | Jumping between sections of a long page as it scrolls.        |
| [AppShell](/docs/components/app-shell)    | Framing a page with a header, a sidebar and the main content. |
| [Breadcrumb](/docs/components/breadcrumb) | Showing the current location within a hierarchy.              |
| [Pagination](/docs/components/pagination) | Moving through pages of results with page size and jump.      |
| [Sidebar](/docs/components/sidebar)       | Side navigation with groups, submenus and a collapsible rail. |
| [Tabs](/docs/components/tabs)             | Switching between related panels without leaving the task.    |
| [TreeView](/docs/components/tree-view)    | Browsing, selecting and checking items in a nested hierarchy. |

## Feedback & status

| Component                                  | Use it for                                                               |
| ------------------------------------------ | ------------------------------------------------------------------------ |
| [Alert](/docs/components/alert)            | Presenting contextual success, warning, information, or danger messages. |
| [Avatar](/docs/components/avatar)          | Showing a person's picture or initials, status, and groups.              |
| [Badge](/docs/components/badge)            | Displaying compact status, count, or category labels.                    |
| [Chip](/docs/components/chip)              | Representing filters, selections, and removable values.                  |
| [EmptyState](/docs/components/empty-state) | Explaining an empty list or search and offering the next step.           |
| [MeterGroup](/docs/components/meter-group) | Showing several values as segments of one bar, with a legend or cards.   |
| [Progress](/docs/components/progress)      | Showing determinate task or process completion.                          |
| [Sign](/docs/components/sign)              | Marking a status or category with a compact icon in a coloured box.      |
| [Skeleton](/docs/components/skeleton)      | Reserving layout while content is loading.                               |
| [Spinner](/docs/components/spinner)        | Communicating indeterminate loading work.                                |
| [Stepper](/docs/components/stepper)        | Guiding users through a sequenced multi-step flow.                       |
| [Toast](/docs/components/toast)            | Showing transient confirmations, alerts, and background task updates.    |
| [Tooltip](/docs/components/tooltip)        | Adding short contextual information on hover or focus.                   |

## Content & overlays

| Component                                   | Use it for                                                           |
| ------------------------------------------- | -------------------------------------------------------------------- |
| [Calendar](/docs/components/calendar)       | Picking a day, a date range, or several dates from a month grid.     |
| [Card](/docs/components/card)               | Grouping related content, summaries, and actions.                    |
| [Carousel](/docs/components/carousel)       | Showing slides one step at a time with arrows and autoplay.          |
| [Chat](/docs/components/chat)               | Messaging with read receipts, editing, and conversation lists.       |
| [Description](/docs/components/description) | Listing label/value pairs on detail pages, in one to four columns.   |
| [Dialog](/docs/components/dialog)           | Handling focused forms, confirmations, and blocking decisions.       |
| [Divider](/docs/components/divider)         | Separating content sections with an optional aligned label.          |
| [Drawer](/docs/components/drawer)           | Showing navigation, filters, or details over the current page.       |
| [Onboarding](/docs/components/onboarding)   | Walking users through a page with spotlight steps or centered cards. |
| [Popconfirm](/docs/components/popconfirm)   | Confirming an action in a small bubble next to its trigger.          |
| [Popover](/docs/components/popover)         | Displaying additional content or actions in a floating panel.        |
| [Splitter](/docs/components/splitter)       | Resizing side-by-side or stacked panels with drag handles.           |
| [Table](/docs/components/table)             | Scanning, sorting, filtering, and paginating structured data.        |
| [Timeline](/docs/components/timeline)       | Showing a sequence of events along a horizontal or vertical line.    |

## Patterns

Composed from the components above rather than shipped as one. There is no
component to import — the page shows the composition, and the design system
supplies the pieces it needs.

| Pattern                                   | Use it for                                                                                         |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [DatePicker](/docs/components/datepicker) | Picking a date behind a trigger: `Popover` + `Calendar`, and for a typable field, `useDatePicker`. |

Start with [Composition & styling](/docs/foundations/composition-styling) to
learn the shared compound, slot, and customization model.
