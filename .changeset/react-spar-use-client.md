---
'@takeoff-ui/react-spar': patch
---

Add the `"use client"` directive to the top of the built bundles
(`dist/index.mjs`, `dist/index.cjs`). Next.js App Router no longer treats the
package as a Server Component module, so `TakeoffSparProvider` and the other
components and hooks can be imported straight from a server component or layout
without a local `"use client"` wrapper.
