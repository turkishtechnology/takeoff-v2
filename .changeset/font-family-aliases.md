---
'@takeoff-design/tokens': patch
---

Declare the TK Text and TK Display font files under the family names the tokens
use. `variables.css` sets `--family-body: 'TK Text'` and
`--family-title: 'TK DISPLAY'` (from Figma), but `fonts.css` only declared
`tk-text` and `tk-display`, so the shipped fonts applied only when `fonts.css`
loaded after `variables.css`. Now they apply in either order. No visible change
for apps that import `theme.css`; apps that import `variables.css` and
`fonts.css` separately, in that order or alone, get the TK fonts instead of the
system fallback.
