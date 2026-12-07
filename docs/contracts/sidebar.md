# Sidebar contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Data attributes

Sidebar wraps the new Spar `Sidebar` primitive. Recorded here per rule 10.

- **Root carries the size:** `data-size` (`small` | `base` | `large`). Items and
  submenu triggers are styled through root-level descendant selectors, so no
  part re-emits it.
- **Collapsed state is Spar's:** `data-state` (`expanded` | `collapsed`) and
  `data-collapsed` (presence) on the root, mirrored as `data-state` on
  `Sidebar.Trigger`. The recipe keys every rail rule on `[data-collapsed]`.
- **`data-type` lives on `Sidebar.Header` and `Sidebar.Footer`**, not the root:
  each band picks its own style (`basic` | `divided` | `light` | `dark` |
  `primary` — the Card header vocabulary).
- **The current item is not mirrored** (rule 7). Spar's `SidebarItem` carries
  `aria-current="page"` (and its own `data-current`); the recipe keys on
  `[aria-current='page']`. `data-disabled` is Spar-emitted.
- **Submenu triggers carry Spar's `data-state`** (`open` | `closed`, always
  `closed` on the rail).
- **Widths are custom properties, not attributes:**
  `--tk-sidebar-expanded-width` / `--tk-sidebar-collapsed-width`, so a layout
  can read or override them (Pagination `--tk-pagination-digits` precedent).
