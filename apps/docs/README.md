# docs

Docusaurus site for public `@takeoff-ui/react-spar` product docs and component
demos.

## Languages

The site is built in English (`en`, the default, served at the root), Turkish
(`tr`), German (`de`), French (`fr`) and Arabic (`ar`, right-to-left), each
under its own path (`/tr/docs/…`). Configuration: `i18n` in
`docusaurus.config.ts`.

- Site strings (navbar, buttons, sidebar categories) use `translate()` or
  `<Translate>` from `@docusaurus/Translate`. After adding one, run
  `npx docusaurus write-translations --locale <tr|de|fr|ar>` and fill the new
  keys in `i18n/<locale>/code.json`.
- Doc pages are translated segment by segment (prose blocks, headings,
  frontmatter title/description) in
  `translations/<locale>/<plugin>/<page>.json`. `pnpm run gen:i18n` (part of
  predev/prebuild) writes the localized MDX into `i18n/<locale>/…/current/`
  (gitignored) from the current English page, so code examples and API tables
  always match English. A segment whose English text changed falls back to
  English until it is translated again.
- After changing an English page: `node scripts/i18n-pages.mjs extract <locale>`
  adds the new segments (`translation: null`), fill them, then
  `pnpm run i18n:status` (CI runs it with `--strict`: a translation that drops a
  code span, link, anchor or tag fails).
- `DOCS_LOCALES=en pnpm build` builds English only (much faster); without it
  every language is built.
- On Arabic the navbar RTL switch is hidden: the site already is right-to-left.
  On the other languages it stays, to check right-to-left behaviour.
