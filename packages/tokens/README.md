# @takeoff-design/tokens

Design token outputs for Takeoff Design. The package ships generated CSS, SCSS,
JavaScript, Tailwind theme assets, fonts CSS, and component recipe styles.

## Install

```bash
pnpm add @takeoff-design/tokens
```

For GitHub Packages, configure the registry first:

```ini
@takeoff-design:registry=https://npm.pkg.github.com
```

## Usage

```css
@import '@takeoff-design/tokens/css/default/theme.css';
```

```scss
@use '@takeoff-design/tokens/scss/variables';
@use '@takeoff-design/tokens/scss/components';
```

### Per-recipe CSS

`theme.css` carries every component. To load only the components you use, import
the per-recipe files instead of the component part of `theme.css`:

```css
/* 1. Tokens: CSS custom properties for your brand (no component rules). */
@import '@takeoff-design/tokens/css/default/variables.css';
/* 2. Shared base: global custom properties the recipes read (e.g. --tk-radius-pill). */
@import '@takeoff-design/tokens/css/base.css';
/* 3. Fonts, if you use the Takeoff fonts. */
@import '@takeoff-design/tokens/css/fonts.css';
/* 4. The recipes you use. */
@import '@takeoff-design/tokens/css/components/button.css';
@import '@takeoff-design/tokens/css/components/dialog.css';
```

Notes:

- Each file is self-contained: a recipe that reuses another's rules (for example
  `context-menu` and `dropdown`) carries its own copy, so no recipe needs
  another.
- Files hold component rules only. They need `variables.css` and `base.css`
  loaded on the page first.
- Order matters only when two recipes style the same element at equal
  specificity. Concatenated in the order of `styles/_recipes.scss` (the cascade
  order), the files give the same rules in the same order as `theme.css`. Import
  recipes in that order if you mix several components on one element. Recipes
  are independent otherwise.
- Do not load both `theme.css` and the per-recipe files: the rules would be
  duplicated.
- File names are the recipe names (`css/components/<name>.css`), the same names
  as the react-spar component folders. They reach you through the existing
  `./css/*` export, so no new export path exists.

```js
import tokens from '@takeoff-design/tokens';
```

```css
@import '@takeoff-design/tokens/tailwind/theme.css';
```

Raw source token JSON and internal sync/build scripts are repository internals
and are not part of the npm package contract.
