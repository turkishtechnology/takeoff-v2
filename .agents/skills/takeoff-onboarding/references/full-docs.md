# Onboarding

`Onboarding` is a product tour: a series of step cards that point at parts of
the page behind a dimmed overlay with a spotlight cutout, or sit in the middle
of the screen when a step has no target. Behavior — steps, positioning, the
overlay, focus and keyboard — comes from the headless Spar `Tour` primitive; the
card follows the Takeoff design.

## Usage

```tsx
import { Onboarding } from '@takeoff-ui/react-spar';
```

```tsx
<Onboarding>
  <Onboarding.Overlay />
  <Onboarding.Step target="#search">
    <Onboarding.Content>
      <Onboarding.Arrow />
      <Onboarding.Header>
        <Onboarding.Icon />
        <Onboarding.Title />
        <Onboarding.Close />
      </Onboarding.Header>
      <Onboarding.Body>
        <Onboarding.Media />
        <Onboarding.Description />
      </Onboarding.Body>
      <Onboarding.Footer>
        <Onboarding.Progress />
        <Onboarding.Actions>
          <Onboarding.Prev />
          <Onboarding.Next />
        </Onboarding.Actions>
      </Onboarding.Footer>
    </Onboarding.Content>
  </Onboarding.Step>
</Onboarding>
```

Each `Onboarding.Step` is one card. Steps run in the order they mount. A step's
`target` is a CSS selector, an element, a ref or a function returning an
element; the card sits next to it and the overlay cuts a spotlight around it. A
step without a target, or one whose target is not on the page, is shown as a
centered card.

## Playground

```tsx
function PlaygroundDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button id="tour-search" onClick={() => setOpen(true)}>
        Start tour
      </Button>
      <Button id="tour-filters" variant="black" appearance="outlined">
        Filters
      </Button>
      <Button id="tour-export" variant="black" appearance="text">
        Export
      </Button>

      <Onboarding open={open} onOpenChange={setOpen}>
        <Onboarding.Overlay />

        <Onboarding.Step target="#tour-search">
          <Onboarding.Content>
            <Onboarding.Arrow />
            <Onboarding.Header>
              <Onboarding.Icon>
                <FlashIconOutlinedRounded />
              </Onboarding.Icon>
              <Onboarding.Title>Search flights</Onboarding.Title>
              <Onboarding.Close />
            </Onboarding.Header>
            <Onboarding.Body>
              <Onboarding.Description>
                Find any flight by its number, route or date.
              </Onboarding.Description>
            </Onboarding.Body>
            <Onboarding.Footer>
              <Onboarding.Progress />
              <Onboarding.Actions>
                <Onboarding.Prev />
                <Onboarding.Next />
              </Onboarding.Actions>
            </Onboarding.Footer>
          </Onboarding.Content>
        </Onboarding.Step>

        <Onboarding.Step target="#tour-filters" side="right">
          <Onboarding.Content>
            <Onboarding.Arrow />
            <Onboarding.Header>
              <Onboarding.Icon>
                <FlashIconOutlinedRounded />
              </Onboarding.Icon>
              <Onboarding.Title>Filter the list</Onboarding.Title>
              <Onboarding.Close />
            </Onboarding.Header>
            <Onboarding.Body>
              <Onboarding.Description>
                Narrow the results by airline, cabin or departure time.
              </Onboarding.Description>
            </Onboarding.Body>
            <Onboarding.Footer>
              <Onboarding.Progress />
              <Onboarding.Actions>
                <Onboarding.Prev />
                <Onboarding.Next />
              </Onboarding.Actions>
            </Onboarding.Footer>
          </Onboarding.Content>
        </Onboarding.Step>

        <Onboarding.Step target="#tour-export" side="top">
          <Onboarding.Content>
            <Onboarding.Arrow />
            <Onboarding.Header>
              <Onboarding.Icon>
                <FlashIconOutlinedRounded />
              </Onboarding.Icon>
              <Onboarding.Title>Export</Onboarding.Title>
              <Onboarding.Close />
            </Onboarding.Header>
            <Onboarding.Body>
              <Onboarding.Description>
                Download the current results as a spreadsheet.
              </Onboarding.Description>
            </Onboarding.Body>
            <Onboarding.Footer>
              <Onboarding.Progress />
              <Onboarding.Actions>
                <Onboarding.Prev />
                <Onboarding.Next />
              </Onboarding.Actions>
            </Onboarding.Footer>
          </Onboarding.Content>
        </Onboarding.Step>
      </Onboarding>
    </div>
  );
}

render(<PlaygroundDemo />);
```

## Centered steps

Leave out `target` for a welcome or "what's new" card in the middle of the
screen. Centered cards use the larger modal layout, and `Onboarding.Media` holds
an image or illustration.

```tsx
function CenteredDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Show welcome</Button>
      <Onboarding open={open} onOpenChange={setOpen}>
        <Onboarding.Overlay />
        <Onboarding.Step>
          <Onboarding.Content>
            <Onboarding.Header>
              <Onboarding.Icon>
                <FlashIconOutlinedRounded />
              </Onboarding.Icon>
              <Onboarding.Title>Welcome aboard</Onboarding.Title>
              <Onboarding.Close />
            </Onboarding.Header>
            <Onboarding.Body>
              <Onboarding.Media
                style={{
                  background:
                    'linear-gradient(135deg, #e30a17 0%, #2c3e50 100%)',
                }}
              />
              <Onboarding.Description>
                A quick look at what is new in this release.
              </Onboarding.Description>
            </Onboarding.Body>
            <Onboarding.Footer>
              <Onboarding.Progress type="dot" />
              <Onboarding.Actions>
                <Onboarding.Prev />
                <Onboarding.Next />
              </Onboarding.Actions>
            </Onboarding.Footer>
          </Onboarding.Content>
        </Onboarding.Step>
        <Onboarding.Step>
          <Onboarding.Content>
            <Onboarding.Header>
              <Onboarding.Icon>
                <FlashIconOutlinedRounded />
              </Onboarding.Icon>
              <Onboarding.Title>Faster search</Onboarding.Title>
              <Onboarding.Close />
            </Onboarding.Header>
            <Onboarding.Body>
              <Onboarding.Media
                style={{
                  background:
                    'linear-gradient(135deg, #2c3e50 0%, #e30a17 100%)',
                }}
              />
              <Onboarding.Description>
                Results now load as you type.
              </Onboarding.Description>
            </Onboarding.Body>
            <Onboarding.Footer>
              <Onboarding.Progress type="dot" />
              <Onboarding.Actions>
                <Onboarding.Prev />
                <Onboarding.Next />
              </Onboarding.Actions>
            </Onboarding.Footer>
          </Onboarding.Content>
        </Onboarding.Step>
      </Onboarding>
    </>
  );
}

render(<CenteredDemo />);
```

## Type and band types

`type` on the root sets the card surface (`basic`, `light`, `dark`).
`headerType` and `footerType` style the header and footer bands (`basic`,
`divided`, `light`, `dark`, `primary`). The arrow takes the colour of the band
it touches, and `Onboarding.Prev` / `Onboarding.Next` turn white on a dark or
primary footer unless you pass `variant`.

```tsx
function TypeDemo() {
  const variants = [
    { type: 'basic', headerType: 'basic', footerType: 'basic' },
    { type: 'light', headerType: 'light', footerType: 'light' },
    { type: 'basic', headerType: 'primary', footerType: 'divided' },
    { type: 'dark', headerType: 'dark', footerType: 'dark' },
  ];
  const [current, setCurrent] = useState(null);

  return (
    <div className="flex flex-wrap justify-center gap-3">
      {variants.map((variant, index) => (
        <Button
          key={index}
          id={'type-target-' + index}
          variant="black"
          appearance="outlined"
          onClick={() => setCurrent(index)}
        >
          {variant.type} / {variant.headerType}
        </Button>
      ))}

      {variants.map((variant, index) => (
        <Onboarding
          key={index}
          type={variant.type}
          open={current === index}
          onOpenChange={open => !open && setCurrent(null)}
        >
          <Onboarding.Overlay />
          <Onboarding.Step target={'#type-target-' + index}>
            <Onboarding.Content>
              <Onboarding.Arrow />
              <Onboarding.Header headerType={variant.headerType}>
                <Onboarding.Icon>
                  <FlashIconOutlinedRounded />
                </Onboarding.Icon>
                <Onboarding.Title>{variant.type} card</Onboarding.Title>
                <Onboarding.Close />
              </Onboarding.Header>
              <Onboarding.Body>
                <Onboarding.Description>
                  type="{variant.type}", headerType="{variant.headerType}",
                  footerType="{variant.footerType}".
                </Onboarding.Description>
              </Onboarding.Body>
              <Onboarding.Footer footerType={variant.footerType}>
                <Onboarding.Progress type="text" />
                <Onboarding.Actions>
                  <Onboarding.Next />
                </Onboarding.Actions>
              </Onboarding.Footer>
            </Onboarding.Content>
          </Onboarding.Step>
        </Onboarding>
      ))}
    </div>
  );
}

render(<TypeDemo />);
```

## Progress

`Onboarding.Progress` shows where the user is: `text` ("Step 2/5"), `slider`
(the default), `dot` or `stepper`. Screen readers hear it as one image named by
`labels.progress`.

```tsx
function ProgressDemo() {
  const types = ['text', 'slider', 'dot', 'stepper'];
  const [current, setCurrent] = useState(null);

  return (
    <div className="flex flex-wrap justify-center gap-3">
      {types.map(type => (
        <Button
          key={type}
          variant="black"
          appearance="outlined"
          onClick={() => setCurrent(type)}
        >
          {type}
        </Button>
      ))}

      <Onboarding
        open={current !== null}
        onOpenChange={open => !open && setCurrent(null)}
      >
        <Onboarding.Overlay />
        {[1, 2, 3, 4, 5].map(step => (
          <Onboarding.Step key={step}>
            <Onboarding.Content>
              <Onboarding.Header>
                <Onboarding.Title>Progress: {current}</Onboarding.Title>
                <Onboarding.Close />
              </Onboarding.Header>
              <Onboarding.Body>
                <Onboarding.Description>
                  Step {step} of 5.
                </Onboarding.Description>
              </Onboarding.Body>
              <Onboarding.Footer>
                <Onboarding.Progress type={current ?? 'slider'} />
                <Onboarding.Actions>
                  <Onboarding.Prev />
                  <Onboarding.Next />
                </Onboarding.Actions>
              </Onboarding.Footer>
            </Onboarding.Content>
          </Onboarding.Step>
        ))}
      </Onboarding>
    </div>
  );
}

render(<ProgressDemo />);
```

## Labels

Every built-in string comes from `labels`: pass a partial object on the root, or
set `defaultProps.labels` for `Onboarding` in `TakeoffSparProvider` once for the
app. `{current}` and `{total}` are filled in.

```tsx
function LabelsDemo() {
  const [open, setOpen] = useState(false);
  const labels = {
    next: 'İleri',
    finish: 'Bitir',
    prev: 'Geri',
    close: 'Turu kapat',
    progressText: 'Adım {current}/{total}',
    progress: 'Adım {current} / {total}',
  };

  return (
    <>
      <Button id="labels-target" onClick={() => setOpen(true)}>
        Turu başlat
      </Button>
      <Onboarding open={open} onOpenChange={setOpen} labels={labels}>
        <Onboarding.Overlay />
        {['Arama', 'Sonuçlar'].map(title => (
          <Onboarding.Step key={title} target="#labels-target">
            <Onboarding.Content>
              <Onboarding.Arrow />
              <Onboarding.Header>
                <Onboarding.Title>{title}</Onboarding.Title>
                <Onboarding.Close />
              </Onboarding.Header>
              <Onboarding.Body>
                <Onboarding.Description>
                  Etiketler labels ile değişir.
                </Onboarding.Description>
              </Onboarding.Body>
              <Onboarding.Footer>
                <Onboarding.Progress type="text" />
                <Onboarding.Actions>
                  <Onboarding.Prev />
                  <Onboarding.Next />
                </Onboarding.Actions>
              </Onboarding.Footer>
            </Onboarding.Content>
          </Onboarding.Step>
        ))}
      </Onboarding>
    </>
  );
}

render(<LabelsDemo />);
```

## Overlay and spotlight

- `Onboarding.Overlay` dims the page and leaves a rounded hole around the
  target. `padding` (4) and `radius` (8) set the hole.
- Clicks on the dimmed area and on the target are blocked by default. Set
  `allowTargetInteraction` to let the user use the highlighted element.
- Leave out `Onboarding.Overlay` for a non-blocking tour, and set
  `modal={false}` so focus can leave the card.

## Behavior

- `onOpenChange(open, reason)` reports why the tour closed: `'finish'`,
  `'close'`, `'escape'` or `'programmatic'`. Use it to remember that the user
  has seen the tour.
- `onFinish` runs when Next is pressed on the last step.
- `active` / `defaultActive` / `onActiveChange` control the step. An
  uncontrolled tour starts again from `defaultActive` every time it opens.
- The target scrolls into view when a step opens, unless it is already visible.
  `scrollIntoView={false}` on a step turns that off.
- The card flips to the other side and shifts to stay on screen.

## Accessibility & Keyboard

- The card is a `role="dialog"` named by `Onboarding.Title` and described by
  `Onboarding.Description`. Modal tours (the default) add `aria-modal` and keep
  focus inside the card.
- Each step takes focus when it opens. Focus returns to where it was when the
  tour closes.
- `Onboarding.Close` is icon-only and named by `labels.close`.
- `Onboarding.Progress` is one image named by `labels.progress`.

| Key                    | Behavior                                                         |
| ---------------------- | ---------------------------------------------------------------- |
| Escape                 | Closes the tour unless `closeOnEscape={false}`.                  |
| ArrowRight / ArrowLeft | Next / previous step (`keyboardNavigation`), not in text fields. |
| Tab / Shift+Tab        | Cycles focus within the card in a modal tour.                    |

## API Reference

### Onboarding {#onboarding}

See [Spar Tour docs](https://v2.takeoffui.com/headless/docs/Components/Tour) for
primitive behavior.

#### Props {#onboarding-props}

| Name               | Type                        | Default | Description                                                                                                                                   |
| ------------------ | --------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| children           | `React.ReactNode`           | -       | `TourOverlay`, `TourStep`s and anything else.                                                                                                 |
| type               | `OnboardingType`            | 'basic' | Card surface for every step.                                                                                                                  |
| labels             | `Partial<OnboardingLabels>` | -       | Button, progress and close-button strings, merged key by key over the English defaults (and provider `defaultProps.labels`).                  |
| id                 | `string`                    | -       | Base id for ARIA wiring. Each step's title and description ids derive from it. Generated when omitted.                                        |
| open               | `boolean`                   | -       | Controlled open state.                                                                                                                        |
| defaultOpen        | `boolean`                   | false   | Initial open state (uncontrolled).                                                                                                            |
| modal              | `boolean`                   | true    | Modal mode: the content gets `aria-modal="true"` and keeps focus inside (Tab cycles within it). Pair it with `TourOverlay` to block the page. |
| active             | `number`                    | -       | Controlled zero-based index of the active step.                                                                                               |
| defaultActive      | `number`                    | 0       | Initial active step (uncontrolled). The uncontrolled step goes back to this index every time the tour opens.                                  |
| keyboardNavigation | `boolean`                   | true    | ArrowRight / ArrowLeft move to the next / previous step while focus is inside the content (not inside a text field).                          |
| closeOnEscape      | `boolean`                   | true    | Escape pressed inside the content closes the tour.                                                                                            |

#### Events {#onboarding-events}

| Name           | Type                                                | Default | Description                                                                                        |
| -------------- | --------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------- |
| onOpenChange   | `(open: boolean, reason?: TourCloseReason) => void` | -       | Called when the tour opens or closes. `reason` says what closed it.                                |
| onActiveChange | `(index: number) => void`                           | -       | Called with the new index when the active step changes.                                            |
| onFinish       | `() => void`                                        | -       | Called when Next is pressed on the last step, right before the tour closes with reason `'finish'`. |

### Onboarding.Step {#onboarding-step}

#### Props {#onboarding-step-props}

| Name           | Type                               | Default  | Description                                                                                                                                                                                                |
| -------------- | ---------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| children       | `React.ReactNode`                  | -        | Step content, typically a `TourContent`.                                                                                                                                                                   |
| target         | `TourTarget`                       | -        | The element this step highlights. Without one (or when it cannot be found) the content is centered on screen.                                                                                              |
| side           | `Side`                             | 'bottom' | Preferred side of the target for the content. Flips when there is no room.                                                                                                                                 |
| align          | `Align`                            | 'center' | Alignment of the content along the chosen side.                                                                                                                                                            |
| sideOffset     | `number`                           | 12       | Gap in pixels between the target and the content.                                                                                                                                                          |
| scrollIntoView | `boolean \| ScrollIntoViewOptions` | true     | Scroll the target into view when the step opens. `true` scrolls smoothly to the centre of the viewport; pass `ScrollIntoViewOptions` to tune it. Nothing scrolls when the target is already fully visible. |

### Onboarding.Overlay {#onboarding-overlay}

#### Props {#onboarding-overlay-props}

| Name                   | Type                                                         | Default       | Description                                                                                                                          |
| ---------------------- | ------------------------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| children               | `React.ReactNode`                                            | -             |                                                                                                                                      |
| classNames             | `Partial<Record<"root", string>>`                            | -             | Per-slot extra classes.                                                                                                              |
| slotProps              | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -             | Per-slot HTML-attribute overrides.                                                                                                   |
| container              | `HTMLElement \| null`                                        | document.body | Portal container.                                                                                                                    |
| radius                 | `number`                                                     | 8             | Corner radius in pixels of the spotlight cutout.                                                                                     |
| padding                | `number`                                                     | 4             | Space in pixels between the target and the edge of the spotlight cutout.                                                             |
| allowTargetInteraction | `boolean`                                                    | false         | Let the user click and focus the highlighted target through the cutout. When `false` the cutout is visible but blocks pointer input. |
| className              | `string`                                                     | -             |                                                                                                                                      |

#### Data attributes {#onboarding-overlay-data-attributes}

| Attribute        | Applied when                       | Purpose                                               |
| ---------------- | ---------------------------------- | ----------------------------------------------------- |
| data-slot="root" | Always                             | Stable selector for wrapper styling on the root slot. |
| data-state       | Always                             | `open` while rendered. Emitted by Spar.               |
| data-spotlight   | When the active step has a target. | The overlay has a cutout around the target.           |

### Onboarding.Content {#onboarding-content}

#### Props {#onboarding-content-props}

| Name       | Type                                                         | Default       | Description                        |
| ---------- | ------------------------------------------------------------ | ------------- | ---------------------------------- |
| children   | `React.ReactNode`                                            | -             |                                    |
| classNames | `Partial<Record<"root", string>>`                            | -             | Per-slot extra classes.            |
| slotProps  | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -             | Per-slot HTML-attribute overrides. |
| container  | `HTMLElement \| null`                                        | document.body | Portal container.                  |
| className  | `string`                                                     | -             |                                    |

#### Events {#onboarding-content-events}

| Name            | Type                             | Default | Description                                                                                        |
| --------------- | -------------------------------- | ------- | -------------------------------------------------------------------------------------------------- |
| onOpenAutoFocus | `(event: Event) => void`         | -       | Called when a step's content takes focus. Cancelable: `preventDefault()` leaves focus where it is. |
| onEscapeKeyDown | `(event: KeyboardEvent) => void` | -       | Called on Escape inside the content. `preventDefault()` keeps the tour open.                       |

#### Data attributes {#onboarding-content-data-attributes}

| Attribute             | Applied when                             | Purpose                                                                |
| --------------------- | ---------------------------------------- | ---------------------------------------------------------------------- |
| data-slot="root"      | Always                                   | Stable selector for wrapper styling on the root slot.                  |
| data-type             | Always                                   | Reflects the root `type` (card surface).                               |
| data-state            | Always                                   | `open` while rendered. Emitted by Spar.                                |
| data-placement        | Always                                   | Resolved side, or `center` when the step has no target (modal layout). |
| data-side             | Targeted steps                           | Resolved side after flipping.                                          |
| data-align            | Targeted steps                           | Resolved alignment.                                                    |
| data-reference-hidden | When the target is scrolled out of view. | Hook to hide or fade the card.                                         |

### Onboarding.Arrow {#onboarding-arrow}

#### Data attributes {#onboarding-arrow-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Onboarding.Header {#onboarding-header}

#### Props {#onboarding-header-props}

| Name       | Type                                                         | Default | Description                                                        |
| ---------- | ------------------------------------------------------------ | ------- | ------------------------------------------------------------------ |
| children   | `React.ReactNode`                                            | -       | `Onboarding.Icon`, `Onboarding.Title`, badges, `Onboarding.Close`. |
| headerType | `OnboardingHeaderType`                                       | 'basic' | Band treatment.                                                    |
| classNames | `Partial<Record<"root", string>>`                            | -       | Per-slot extra classes.                                            |
| slotProps  | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML-attribute overrides.                                 |
| className  | `string`                                                     | -       |                                                                    |

#### Data attributes {#onboarding-header-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |
| data-header-type | Always       | Reflects the resolved `headerType`.                   |

### Onboarding.Icon {#onboarding-icon}

#### Data attributes {#onboarding-icon-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Onboarding.Title {#onboarding-title}

#### Data attributes {#onboarding-title-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Onboarding.Close {#onboarding-close}

#### Data attributes {#onboarding-close-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |
| data-tour-close  | Always       | Emitted by Spar.                                      |

### Onboarding.Body {#onboarding-body}

#### Data attributes {#onboarding-body-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Onboarding.Media {#onboarding-media}

#### Data attributes {#onboarding-media-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Onboarding.Description {#onboarding-description}

#### Data attributes {#onboarding-description-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Onboarding.Footer {#onboarding-footer}

#### Props {#onboarding-footer-props}

| Name       | Type                                                         | Default | Description                                     |
| ---------- | ------------------------------------------------------------ | ------- | ----------------------------------------------- |
| children   | `React.ReactNode`                                            | -       | `Onboarding.Progress` and `Onboarding.Actions`. |
| footerType | `OnboardingFooterType`                                       | 'basic' | Band treatment.                                 |
| classNames | `Partial<Record<"root", string>>`                            | -       | Per-slot extra classes.                         |
| slotProps  | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML-attribute overrides.              |
| className  | `string`                                                     | -       |                                                 |

#### Data attributes {#onboarding-footer-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |
| data-footer-type | Always       | Reflects the resolved `footerType`.                   |

### Onboarding.Progress {#onboarding-progress}

#### Props {#onboarding-progress-props}

| Name       | Type                                                                         | Default  | Description                                                                                                   |
| ---------- | ---------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------- |
| children   | `React.ReactNode`                                                            | -        |                                                                                                               |
| type       | `OnboardingProgressType`                                                     | 'slider' | Indicator style: `'text'` ("Step 1/5"), `'slider'` (01 ▬── 05), `'dot'` (pill + dots) or `'stepper'` (rings). |
| classNames | `Partial<Record<OnboardingProgressSlot, string>>`                            | -        | Per-slot extra classes.                                                                                       |
| slotProps  | `Partial<Record<OnboardingProgressSlot, React.HTMLAttributes<HTMLElement>>>` | -        | Per-slot HTML-attribute overrides.                                                                            |
| className  | `string`                                                                     | -        |                                                                                                               |

#### Data attributes {#onboarding-progress-data-attributes}

| Attribute        | Applied when                   | Purpose                                               |
| ---------------- | ------------------------------ | ----------------------------------------------------- |
| data-slot="root" | Always                         | Stable selector for wrapper styling on the root slot. |
| data-type        | Always                         | Reflects the resolved progress `type`.                |
| data-complete    | On the last step               | Every step is reached.                                |
| data-state       | On `item` slots (dot, stepper) | `complete`, `current` or `upcoming`.                  |

### Onboarding.Actions {#onboarding-actions}

#### Data attributes {#onboarding-actions-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Onboarding.Prev {#onboarding-prev}

#### Data attributes {#onboarding-prev-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |
| data-tour-prev   | Always       | Emitted by Spar. Not rendered on the first step.      |

### Onboarding.Next {#onboarding-next}

#### Data attributes {#onboarding-next-data-attributes}

| Attribute        | Applied when     | Purpose                                               |
| ---------------- | ---------------- | ----------------------------------------------------- |
| data-slot="root" | Always           | Stable selector for wrapper styling on the root slot. |
| data-tour-next   | Always           | Emitted by Spar.                                      |
| data-last        | On the last step | Next finishes the tour.                               |

### Type Definitions {#onboarding-type-definitions}

| Name                      | Definition                                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------------------------- |
| OnboardingType            | `'basic' \| 'light' \| 'dark'`                                                                          |
| OnboardingLabels          | `{ next: string; finish: string; prev: string; close: string; progressText: string; progress: string }` |
| TourCloseReason           | `'finish' \| 'close' \| 'escape' \| 'programmatic'`                                                     |
| TourTarget                | `string \| Element \| RefObject<Element \| null> \| (() => Element \| null) \| null`                    |
| Side                      | `'top' \| 'right' \| 'bottom' \| 'left'`                                                                |
| Align                     | `'start' \| 'center' \| 'end'`                                                                          |
| ScrollIntoViewOptions     | `{ block?: ScrollLogicalPosition; inline?: ScrollLogicalPosition }`                                     |
| OnboardingHeaderType      | `'basic' \| 'divided' \| 'light' \| 'dark' \| 'primary'`                                                |
| TourNavigationRenderProps | `{ active: number; count: number; isFirst: boolean; isLast: boolean }`                                  |
| OnboardingFooterType      | `'basic' \| 'divided' \| 'light' \| 'dark' \| 'primary'`                                                |
| OnboardingProgressType    | `'text' \| 'slider' \| 'dot' \| 'stepper'`                                                              |
| OnboardingProgressSlot    | `'root' \| 'item' \| 'track' \| 'bar' \| 'count' \| 'current'`                                          |

## When to use

a first-run or "what is new" walkthrough of an existing screen, or a short
welcome sequence. Not this — a multi-step form is `Stepper`; one hint on one
control is `Tooltip` / `Popover`; a blocking decision is `Dialog`.
