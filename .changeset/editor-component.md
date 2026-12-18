---
'@takeoff-ui/react-spar': minor
'@takeoff-design/tokens': minor
---

Add the `Editor` component: a rich text editor (Tiptap) with a formatting
toolbar, tables, images, links and an HTML source mode. HTML in via `value`,
HTML out via `onValueChange`. Import it from `@takeoff-ui/react-spar/editor`;
Tiptap is an optional peer dependency that only apps using the editor install.
It also edits text and background colour, sub/superscript, indent and table cell
colour, and offers opt-in iframe embeds (`embedHosts`) and full screen
(`showFullscreen`). The optional peers are now `@tiptap/extension-subscript` and
`-superscript` as well.
