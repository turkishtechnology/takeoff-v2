# OtpInput

`OtpInput` collects a one-time code — an SMS or e-mail verification code, a PIN,
a booking reference — in one box per character. Each box is a real, labelled
`<input>`, so screen readers, zoom and native selection work as they do in any
field. The value is one string with no gaps.

Without children the root renders `length` boxes (default `6`) in one group, so
`<OtpInput />` is the whole anatomy in most screens. Compose `OtpInput.Group`,
`OtpInput.Slot` and `OtpInput.Separator` to split a code.

## Usage

```tsx
import { Field, OtpInput } from '@takeoff-ui/react-spar';
```

```tsx
<OtpInput aria-label="Verification code" />

<Field>
  <Field.Label>Verification code</Field.Label>
  <OtpInput value={code} onValueChange={setCode} onValueComplete={verify} />
</Field>

<OtpInput aria-label="Verification code">
  <OtpInput.Group>
    <OtpInput.Slot index={0} />
  </OtpInput.Group>
  <OtpInput.Separator />
</OtpInput>
```

## Playground

```tsx
function PlaygroundDemo() {
  const [code, setCode] = React.useState('');

  return (
    <Field>
      <Field.Label>Verification code</Field.Label>
      <OtpInput value={code} onValueChange={setCode} />
      <Field.Description>
        {code.length === 6
          ? 'Code entered: ' + code
          : 'Enter the 6-digit code we sent you.'}
      </Field.Description>
    </Field>
  );
}

render(<PlaygroundDemo />);
```

## Groups and separator

Place `OtpInput.Group`s with an `OtpInput.Separator` between them to split a
code. Each `OtpInput.Slot` takes its 0-based `index`; render every index from
`0` to `length - 1` once. The separator is hidden from assistive technology;
children replace its default dash.

```tsx
<OtpInput aria-label="Verification code">
  <OtpInput.Group>
    <OtpInput.Slot index={0} />
    <OtpInput.Slot index={1} />
    <OtpInput.Slot index={2} />
  </OtpInput.Group>
  <OtpInput.Separator />
  <OtpInput.Group>
    <OtpInput.Slot index={3} />
    <OtpInput.Slot index={4} />
    <OtpInput.Slot index={5} />
  </OtpInput.Group>
</OtpInput>
```

## Sizes

`size` follows Input's scale — `small`, `base` (default) and `large` — so a code
field lines up with the inputs around it.

```tsx
<div className="flex flex-col items-start gap-6">
  <OtpInput aria-label="Small code" size="small" length={4} />
  <OtpInput aria-label="Base code" size="base" length={4} />
  <OtpInput aria-label="Large code" size="large" length={4} />
</div>
```

## Characters and hiding

`type` sets what the boxes accept: `numeric` (default, with a numeric mobile
keyboard), `alphanumeric` or `alphabetic`. Anything else is dropped as it is
typed or pasted. `obscure` hides the characters; `placeholder` marks empty
boxes.

```tsx
<div className="flex flex-col items-start gap-6">
  <Field>
    <Field.Label>Booking reference</Field.Label>
    <OtpInput type="alphanumeric" placeholder="·" />
  </Field>
  <Field>
    <Field.Label>PIN</Field.Label>
    <OtpInput length={4} obscure />
  </Field>
</div>
```

## States

`invalid`, `readOnly` and `disabled` are inherited from a surrounding `Field`
(or set directly). A read-only code stays focusable and selectable.

```tsx
<div className="flex flex-col items-start gap-6">
  <Field invalid>
    <Field.Label>Invalid</Field.Label>
    <OtpInput length={4} defaultValue="1234" />
    <Field.ErrorMessage>That code is not right.</Field.ErrorMessage>
  </Field>
  <Field readOnly>
    <Field.Label>Read-only</Field.Label>
    <OtpInput length={4} defaultValue="1234" />
  </Field>
  <Field disabled>
    <Field.Label>Disabled</Field.Label>
    <OtpInput length={4} />
  </Field>
</div>
```

## Forms and completion

`name` submits the code through a hidden input. `onValueComplete` fires once
each time the last box fills — the place to verify the code or submit the form.

```tsx
function FormDemo() {
  const [submitted, setSubmitted] = React.useState(null);
  const formRef = React.useRef(null);

  return (
    <form
      ref={formRef}
      className="flex flex-col items-start gap-4"
      onSubmit={event => {
        event.preventDefault();
        setSubmitted(new FormData(event.currentTarget).get('code'));
      }}
    >
      <Field>
        <Field.Label>Verification code</Field.Label>
        <OtpInput
          name="code"
          length={4}
          onValueComplete={() => formRef.current.requestSubmit()}
        />
        <Field.Description>
          The form submits itself when the last box fills.
        </Field.Description>
      </Field>
      <Button type="submit">Verify</Button>
      <output>
        {submitted === null ? 'Nothing submitted yet' : 'code = ' + submitted}
      </output>
    </form>
  );
}

render(<FormDemo />);
```

## Behavior

- Typing an accepted character fills the focused box and moves to the next.
- Backspace removes the focused character, or the previous one when the box is
  empty; later characters shift left. Delete removes the focused character
  without moving.
- Focus never rests past the first empty box, so the value has no gaps.
- A paste fills from the focused box; a paste as long as the code replaces it
  whole, wherever focus is. Spaces and dashes in a pasted code are dropped.
- The first box carries `autocomplete="one-time-code"`, so iOS and Android offer
  the code from an SMS; the autofill spreads across the boxes like a paste.

## Accessibility

- The root is a `role="group"`; name it with `aria-label` or a `Field.Label`
  (which also focuses the first box when clicked).
- Each box is named from `slotLabel` (default `"Character {index} of {length}"`)
  and described by the `Field` description or error message.
- ArrowLeft / ArrowRight move between boxes, Home and End jump to the first and
  last reachable box, and every box is a tab stop.
- `invalid`, `required`, `readOnly` and `disabled` map to their ARIA and native
  counterparts on every box.

## API Reference

### OtpInput {#otp-input}

#### Props {#otp-input-props}

| Name         | Type                                                         | Default                         | Description                                                                                                                            |
| ------------ | ------------------------------------------------------------ | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| children     | `React.ReactNode`                                            | -                               | `OtpInput.Group` / `OtpInput.Slot` / `OtpInput.Separator` layout. When omitted, the root renders `length` boxes in one group.          |
| size         | `OtpInputSize`                                               | 'base'                          | Box size, on Input's scale.                                                                                                            |
| slotLabel    | `string`                                                     | 'Character {index} of {length}' | Accessible name of each box. `{index}` is the 1-based position and `{length}` the box count. A blank string falls back to the default. |
| classNames   | `Partial<Record<"root", string>>`                            | -                               | Per-slot class name overrides.                                                                                                         |
| slotProps    | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -                               | Per-slot HTML attribute overrides.                                                                                                     |
| form         | `string`                                                     | -                               | The `form` the hidden input belongs to.                                                                                                |
| defaultValue | `string`                                                     | -                               | Uncontrolled initial value. Used only on mount.                                                                                        |
| autoFocus    | `boolean`                                                    | false                           | Focus the first box on mount.                                                                                                          |
| value        | `string`                                                     | -                               | Controlled value. Always contiguous: the characters of boxes 1…n with no gaps.                                                         |
| disabled     | `boolean`                                                    | -                               | Disabled state. When inside a Field, inherited from Field.                                                                             |
| type         | `OtpInputType`                                               | 'numeric'                       | Characters the boxes accept. Rejected characters are dropped.                                                                          |
| length       | `number`                                                     | 6                               | Number of characters (boxes).                                                                                                          |
| name         | `string`                                                     | -                               | Form field name. When set, a hidden input submits the value.                                                                           |
| readOnly     | `boolean`                                                    | -                               | Read-only state: boxes stay focusable but cannot be edited. When inside a Field, inherited from Field.                                 |
| placeholder  | `string`                                                     | -                               | Placeholder shown in every empty box.                                                                                                  |
| required     | `boolean`                                                    | -                               | Required state. When inside a Field, inherited from Field.                                                                             |
| invalid      | `boolean`                                                    | -                               | Validation state. When inside a Field, inherited from Field.                                                                           |
| obscure      | `boolean`                                                    | false                           | Hide the characters (`type="password"` boxes).                                                                                         |
| className    | `string`                                                     | -                               | Appends custom classes to the root slot of this part.                                                                                  |

#### Events {#otp-input-events}

| Name            | Type                      | Default | Description                                                 |
| --------------- | ------------------------- | ------- | ----------------------------------------------------------- |
| onValueChange   | `(value: string) => void` | -       | Fired with the new value on every change.                   |
| onValueComplete | `(value: string) => void` | -       | Fired once each time the value reaches `length` characters. |

#### Data attributes {#otp-input-data-attributes}

| Attribute        | Applied when                                                | Purpose                                                                                          |
| ---------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| data-slot="root" | Always                                                      | Stable selector for wrapper styling on the root slot.                                            |
| data-size        | Always                                                      | Reflects the resolved `size` (`small` \| `base` \| `large`); the recipe sizes the boxes from it. |
| data-complete    | The value has `length` characters                           | Styling hook for a full code (Spar-emitted).                                                     |
| data-invalid     | invalid (own prop or inherited from a surrounding `Field`)  | Paints every box with the danger border (Spar-emitted).                                          |
| data-disabled    | disabled (own prop or inherited from a surrounding `Field`) | Marks a disabled field (Spar-emitted).                                                           |
| data-readonly    | readOnly (own prop or inherited from a surrounding `Field`) | Marks a read-only field (Spar-emitted).                                                          |

### OtpInput.Group {#otp-input-group}

#### Data attributes {#otp-input-group-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### OtpInput.Slot {#otp-input-slot}

#### Props {#otp-input-slot-props}

| Name       | Type                                                         | Default | Description                                                                               |
| ---------- | ------------------------------------------------------------ | ------- | ----------------------------------------------------------------------------------------- |
| classNames | `Partial<Record<"root", string>>`                            | -       | Per-slot class name overrides.                                                            |
| slotProps  | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.                                                        |
| index      | `number`                                                     | -       | 0-based position of the box. Each index from `0` to `length - 1` should be rendered once. |
| className  | `string`                                                     | -       | Appends custom classes to the root slot of this part.                                     |

#### Data attributes {#otp-input-slot-data-attributes}

| Attribute        | Applied when              | Purpose                                               |
| ---------------- | ------------------------- | ----------------------------------------------------- |
| data-slot="root" | Always                    | Stable selector for wrapper styling on the root slot. |
| data-filled      | The box holds a character | Styling hook for a filled box (Spar-emitted).         |

### OtpInput.Separator {#otp-input-separator}

#### Data attributes {#otp-input-separator-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Type Definitions {#otp-input-type-definitions}

| Name         | Definition                                    |
| ------------ | --------------------------------------------- |
| OtpInputSize | `'small' \| 'base' \| 'large'`                |
| OtpInputType | `'numeric' \| 'alphanumeric' \| 'alphabetic'` |

## When to use

SMS / e-mail verification codes, 2FA codes, short PINs and fixed-length
references. Not this — use `takeoff-input` for free text or a password, and
`Input.Field mask` for a formatted value of variable length.
