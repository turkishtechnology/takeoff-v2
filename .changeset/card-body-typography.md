---
'@takeoff-design/tokens': patch
---

`Card.Body` now sets its own text size: 14px with a 20px line height
(`--desktop-body-s-size`, `--desktop-body-s-line-height`), as in the Figma Card.
The `.tk-card-body` recipe used two tokens that do not exist, so the body
silently inherited its size from the page (16px with a 24px line height on a
default page). Text in `Card.Body` without a size of its own gets smaller;
`Card.Title`, `Card.Description` and `Card.Footer` do not change.
