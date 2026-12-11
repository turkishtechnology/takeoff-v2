# next-smoke

CI fixture, never published. A minimal Next.js App Router app that imports
`@takeoff-ui/react-spar` from the workspace and must `next build` (Turbopack and
webpack), then `scripts/verify.mjs` checks the prerendered HTML.

It guards the package's React Server Components contract: the `"use client"`
entry and the per-file ESM output. Run it after
`pnpm turbo build --filter=@takeoff-ui/react-spar`:

```sh
pnpm --filter next-smoke smoke
```

Known limit: compound parts (`Accordion.Item`, `Dialog.Title`, ...) cannot be
read in a Server Component; use them from a Client Component (`app/client`).
