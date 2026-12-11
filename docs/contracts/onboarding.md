# Onboarding contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Contract

This contract covers `Onboarding`, a product tour (Figma "Onboarding": the step
card, its pointer, header / footer band types, four step indicators, a centered
modal card and a spotlight example). Core has no onboarding component. The
behavior set follows the common tour libraries: Ant Design Tour (steps with or
without a target, `onFinish`), Driver.js (SVG cutout with padding and radius,
blocking the highlighted element), Shepherd.js (modal overlay, focus trap,
Escape, arrow keys), Intro.js / React Joyride (target clicks through the
spotlight, controlled step index, localized labels).

| Decision area             | Contract                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Behavior owner            | **Spar.** A new `Tour` primitive owns open state (with a close reason), the active step, step registration in mount order, target resolution (selector, element, ref, function), scroll into view, positioning (Floating UI flip / shift / arrow / hide), the centered fallback, the overlay cutout geometry and pointer blocking, `role="dialog"` with title / description ids, `aria-modal`, the focus trap, focus on each step, focus return, Escape and arrow-key navigation. Consumer `onClick` / `onKeyDown` run first; `preventDefault()` vetoes.                                                            |
| Naming                    | The Spar primitive is the generic `Tour`; the wrapper is the product name `Onboarding`. Step index vocabulary follows `Stepper` (`active` / `defaultActive` / `onActiveChange`); band types follow `Dialog` (`headerType` / `footerType`).                                                                                                                                                                                                                                                                                                                                                                          |
| Spar API                  | `Tour` (state only: `id`, `open` / `defaultOpen` / `onOpenChange(open, reason)`, `active` / `defaultActive` / `onActiveChange`, `onFinish`, `modal`, `keyboardNavigation`, `closeOnEscape`), `TourStep` (no DOM: `target`, `side`, `align`, `sideOffset`, `scrollIntoView`), `TourOverlay` (polymorphic `svg`: `padding`, `radius`, `allowTargetInteraction`, `container`), `TourContent` (polymorphic `div`), `TourTitle`, `TourDescription`, `TourNext` / `TourPrev` / `TourClose` (plain polymorphic buttons with render-prop children `{ active, count, isFirst, isLast }`), `TourArrow`. New `./tour` subpath. |
| Public API (react-spar)   | `<Onboarding type labels …Tour props>`: `type` (`basic` \| `light` \| `dark`, the card surface). `Onboarding.Header` `headerType` and `Onboarding.Footer` `footerType` (`basic` \| `divided` \| `light` \| `dark` \| `primary`). `Onboarding.Progress` `type` (`text` \| `slider` \| `dot` \| `stepper`, default `slider`). `Onboarding.Prev` / `.Next` `variant` and `appearance` (Button vocabulary). `Onboarding.Overlay` defaults `padding` 4 and `radius` 8.                                                                                                                                                   |
| Public parts              | `Step` (criterion 3: one card per step), `Overlay`, `Content`, `Arrow` (criterion 1 and 3), `Header`, `Body`, `Footer`, `Actions` (criterion 1: band types and layout), `Icon` (criterion 1: Figma sign box), `Title`, `Description` (criterion 2: dialog name and description), `Media` (criterion 1: modal image), `Progress` (criterion 1 and 2: four indicators, one accessible name), `Close`, `Prev`, `Next` (criterion 2: focusable).                                                                                                                                                                        |
| Internal decorative slots | `Progress` `item` (dot / stepper), `track` / `bar` (slider), `count` (slider numbers), `current` (highlighted number in `text`). All inside an `aria-hidden` wrapper; the root is `role="img"` named by `labels.progress`.                                                                                                                                                                                                                                                                                                                                                                                          |
| Nav buttons               | Spar `TourNext` / `TourPrev` / `TourClose` render plain polymorphic elements, not Spar `Button`: nesting the Takeoff `Button` (itself a Spar `Button`) under Spar `Button` would bind Enter / Space twice for a non-native `as`. The wrapper passes `as={NavButton}`, a two-line adapter that forwards the consumer's `as` to the Takeoff `Button` as `buttonAs`. `Onboarding.Footer` shares its resolved `footerType` through a plain context so Prev / Next default to `white` on dark / primary bands.                                                                                                           |
| Centered steps            | A step with no target, or whose target is not found, renders `data-placement="center"`; the recipe switches to the Figma modal layout (480px, radius 16, 64px header, H5 title, media 256px). No separate modal mode.                                                                                                                                                                                                                                                                                                                                                                                               |
| Styling                   | `tk-onboarding-overlay`, `-content`, `-arrow`, `-header`, `-icon`, `-title`, `-close`, `-body`, `-media`, `-description`, `-footer`, `-progress` (`-item`, `-track`, `-bar`, `-count`, `-current`), `-actions`, `-prev`, `-next`; recipe `_onboarding.scss` on foundation variables (no component token JSON in Figma). The arrow fill follows the band it touches via `:has()`. New vocabulary: `data-placement="center"`, `data-spotlight`, progress `data-type` / `data-complete`, item `data-state` (recorded in the data-attribute vocabulary).                                                                |
| User-facing strings       | `labels`: `next`, `finish`, `prev`, `close`, `progressText` (`Step {current}/{total}`), `progress` (`Step {current} of {total}`) in `defaults.ts`; merged defaults → provider `defaultProps.labels` → instance.                                                                                                                                                                                                                                                                                                                                                                                                     |
| Explicit non-goals (v1)   | No async `beforeShow` / waiting for a target to mount, no beacon / hotspot, no "do not show again" storage (use `onOpenChange` reason), no step-order prop (mount order), no multiple simultaneous spotlights, no adapter hook.                                                                                                                                                                                                                                                                                                                                                                                     |
| Implementation order      | 1. Contract. 2. Spar `Tour` + Jest unit / a11y tests + subpath. 3. Wrapper types / base / context / defaults / parts / slot registry. 4. Recipe. 5. Wrapper tests. 6. Docs page, API table, headless page, skill, changeset.                                                                                                                                                                                                                                                                                                                                                                                        |
| Blockers                  | None.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

## Data attributes

Onboarding wraps Spar's `Tour` parts; the header, icon, body, media, footer,
progress and actions are React-enhancement parts. Recorded here per rule 10.

- **Spar emits the placement, not mirrored (rule 7):** on `Onboarding.Content`
  `data-state="open"`, `data-placement` (`top` | `right` | `bottom` | `left`, or
  `center` for a step with no target, which switches the recipe to the modal
  layout), `data-side` / `data-align` (targeted steps only) and
  `data-reference-hidden` (presence, target scrolled out of view). Timeline's
  `data-placement` is an unrelated root variant.
- **`data-spotlight` (Semantic, presence) on `Onboarding.Overlay`** while the
  active step has a target, so the cutout exists. Spar-emitted.
- **`data-type` on `Onboarding.Content`** (`basic` | `light` | `dark`, the card
  surface) comes from the state-only root through context; the content is
  portalled, so the root has no DOM to carry it.
- **Band types:** `data-header-type` on `Onboarding.Header` and
  `data-footer-type` on `Onboarding.Footer` (`basic` | `divided` | `light` |
  `dark` | `primary`, Dialog's vocabulary). The arrow keys its fill on the
  touching band with `:has()`, so it adds no attribute.
- **Progress:** `data-type` (`text` | `slider` | `dot` | `stepper`) and
  `data-complete` (presence, last step) on the root, Progress's meaning;
  `data-state` (`complete` | `current` | `upcoming`) on each `item` slot of the
  dot and stepper indicators; `data-current` (presence) on the first slider
  `count`.
- **Nav buttons** carry Spar's `data-tour-next` (plus `data-last` on the last
  step), `data-tour-prev` and `data-tour-close`, next to the Takeoff Button's
  own `data-variant` / `data-type` / `data-size`.
