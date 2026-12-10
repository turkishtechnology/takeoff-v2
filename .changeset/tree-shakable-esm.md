---
'@takeoff-ui/react-spar': patch
'@turkish-technology/spar': patch
---

Ship the ESM build as one file per source module so bundlers can tree-shake it.
Importing only `Button` now adds about 2 kB (gzip) instead of about 180 kB. The
package entry, exports, CommonJS build and type declarations are unchanged.
