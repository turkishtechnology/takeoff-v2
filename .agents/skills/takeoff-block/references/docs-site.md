# Adding a block to the Takeoff Blocks docs

Paths are relative to `apps/docs`. Copy the nearest existing block and change
it.

1. **Source**: `src/blocks/<category>/<slug>/` with the files from `SKILL.md`.
   The folder name is also the class prefix of the plain CSS version, so it must
   be unique.
2. **Preview wiring**: `src/blocks/<category>/<slug>/index.tsx` exports
   `examples`. Each example has a `state` (`default`, `loading`, `empty` or
   `error`), the `preview` element and the `files` to copy, imported with
   `?raw`. List the block file first, then local components, then the CSS.
3. **Page**: `blocks/<category>/<slug>.mdx` with
   `<BlockPreview block="<category>/<slug>" examples={examples} />`. `gen:llms`
   reads the files from the `block` path, so it must match the folder. Sections:
   when to use (and what to use instead), connect your data, accessibility,
   built with.
4. **Navigation**: add the page to `sidebars.blocks.ts` and to the table in
   `blocks/intro.md`. The first block of a category also needs the category
   there. Use one of `flight-ops`, `crew`, `ground-ops`, `passenger` or
   `maintenance`.
5. **Product menu**: Takeoff Blocks is `unlisted` in
   `src/components/ProductSwitcher/index.tsx`. Remove the flag once there are at
   least three blocks, after the maintainer agrees.
6. **Translations**, for `tr`, `de`, `fr` and `ar`:

   ```bash
   node scripts/i18n-pages.mjs extract <locale>   # adds the new segments
   npx docusaurus write-translations --locale <locale>   # only for a new sidebar category
   pnpm run i18n:status --strict
   ```

   Fill every `translation: null` in
   `translations/<locale>/docusaurus-plugin-content-docs-blocks/`. Keep code
   spans, links, anchors and the number of table columns as they are.

## Check

```bash
pnpm --filter docs check-types
pnpm --filter docs gen:llms   # quick; fails if plain CSS or Tailwind is impossible
npx eslint <files> && npx prettier --check <files>
pnpm --filter docs build      # every language; fails on a broken link
pnpm verify                   # from the repository root, before a pull request
```

In the browser, open the page and go through the checklist in `SKILL.md` with
the state, width, RTL and dark switches.

A change that only touches the docs needs no package release: see
`CONTRIBUTING.md` for the changeset rule.
