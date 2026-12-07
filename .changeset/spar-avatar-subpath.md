---
'@turkish-technology/spar': patch
---

Add the missing `@turkish-technology/spar/avatar` sub-path export. The build
already emitted `dist/avatar.*`, but `package.json` did not list it, so
`import { Avatar } from '@turkish-technology/spar/avatar'` failed. Existing
sub-paths are unchanged; the `exports` and `typesVersions` maps are now
generated from the component folders.
