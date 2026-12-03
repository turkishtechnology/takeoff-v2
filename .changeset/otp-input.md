---
'@turkish-technology/spar': minor
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
---

Add `OtpInput`: a one-time-code field with one box per character. The value is
one contiguous string; typing fills a box and moves on, Backspace and Delete
remove characters (later ones shift left), and a paste or an SMS autofill
(`autocomplete="one-time-code"` on the first box) spreads across the boxes. A
full-length paste replaces the code. `type` (`numeric` / `alphanumeric` /
`alphabetic`) filters what is accepted, `obscure` hides the characters,
`onValueComplete` fires when the last box fills and `name` submits the code
through a hidden input. Inside a `Field` it takes the label, messages and
`disabled` / `readOnly` / `invalid` / `required`. `OtpInput.Group` and
`OtpInput.Separator` split a code into clusters; `size` follows Input's scale.

Spar gains the headless `OtpInput` / `OtpInputSlot` primitive behind it (also at
`@turkish-technology/spar/otp-input`).
