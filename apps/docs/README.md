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
- A docs page is translated by a copy at
  `i18n/<locale>/docusaurus-plugin-content-docs[-headless|-icons]/current/<same path>`.
  A page with no copy shows its English content inside the translated site.
- `DOCS_LOCALES=en pnpm build` builds English only (much faster); without it
  every language is built.
- On Arabic the navbar RTL switch is hidden: the site already is right-to-left.
  On the other languages it stays, to check right-to-left behaviour.
