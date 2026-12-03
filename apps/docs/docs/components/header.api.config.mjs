/**
 * API table source-of-truth for the Header docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * API block of the sibling `header.mdx` whenever this file or
 * `packages/react-spar/src/components/header/types.ts` changes.
 */

const headerTypesFile = 'packages/react-spar/src/components/header/types.ts';
const sparHeaderDocsUrl = 'https://v2.takeoffui.com/headless/docs/Components/Header';

const rootDataAttribute = {
  attribute: 'data-slot="root"',
  appliedWhen: 'Always',
  purpose: 'Stable selector for wrapper styling on the root slot.',
};

const layoutPart = (typeName, displayName, headingBase) => ({
  sourceFile: headerTypesFile,
  typeName,
  displayName,
  headingBase,
  prependPropNames: ['children'],
  appendPropNames: ['className'],
  skipPropNames: ['ref'],
  dataAttributes: [rootDataAttribute],
});

export default {
  components: [
    {
      sourceFile: headerTypesFile,
      typeName: 'HeaderProps',
      displayName: 'Header',
      headingBase: 'header',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      sparDocsUrl: sparHeaderDocsUrl,
      sparDocsLabel: 'Spar Header docs',
      dataAttributes: [
        rootDataAttribute,
        { attribute: 'data-size', appliedWhen: 'Always', purpose: 'Reflects `size`; sets the bar height, link padding and action size.' },
        { attribute: 'data-type', appliedWhen: 'Always', purpose: 'Reflects `type` (main-bar layout).' },
        { attribute: 'data-sticky', appliedWhen: 'When `sticky` is true.', purpose: 'Sticks the header to the top of its scroll container.' },
        { attribute: 'data-state', appliedWhen: 'Always', purpose: '`open` while the navigation menu is open, else `closed`. Emitted by Spar.' },
      ],
    },
    layoutPart('HeaderTopBarProps', 'Header.TopBar', 'header-top-bar'),
    layoutPart('HeaderBarProps', 'Header.Bar', 'header-bar'),
    layoutPart('HeaderSubBarProps', 'Header.SubBar', 'header-sub-bar'),
    layoutPart('HeaderBrandProps', 'Header.Brand', 'header-brand'),
    {
      sourceFile: headerTypesFile,
      typeName: 'HeaderNavProps',
      displayName: 'Header.Nav',
      headingBase: 'header-nav',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        rootDataAttribute,
        { attribute: 'data-variant', appliedWhen: 'Always', purpose: 'Reflects `variant` (link style).' },
        { attribute: 'data-state', appliedWhen: 'Always', purpose: '`open` while the navigation menu is open, else `closed`. Emitted by Spar.' },
      ],
    },
    {
      sourceFile: headerTypesFile,
      typeName: 'HeaderNavLinkProps',
      displayName: 'Header.NavLink',
      headingBase: 'header-nav-link',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        rootDataAttribute,
        { attribute: 'data-active', appliedWhen: 'When `active` is true.', purpose: 'Marks the current page link (with `aria-current="page"`). Emitted by Spar.' },
        { attribute: 'data-slot="content"', appliedWhen: 'When `startContent` / `endContent` is set.', purpose: 'Wraps the icon content.' },
        { attribute: 'data-slot="label"', appliedWhen: 'Always', purpose: 'Wraps the link text.' },
      ],
    },
    layoutPart('HeaderActionsProps', 'Header.Actions', 'header-actions'),
    {
      sourceFile: headerTypesFile,
      typeName: 'HeaderActionProps',
      displayName: 'Header.Action',
      headingBase: 'header-action',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [
        rootDataAttribute,
        { attribute: 'data-variant', appliedWhen: 'Always', purpose: 'Reflects `variant` (open / pressed colour).' },
        { attribute: 'data-rounded', appliedWhen: 'When `rounded` is true.', purpose: 'Circular shape.' },
        { attribute: 'data-slot="indicator"', appliedWhen: 'When `indicator` is true.', purpose: 'The status dot.' },
      ],
    },
    {
      sourceFile: headerTypesFile,
      typeName: 'HeaderMenuToggleProps',
      displayName: 'Header.MenuToggle',
      headingBase: 'header-menu-toggle',
      prependPropNames: ['children'],
      appendPropNames: ['className'],
      skipPropNames: ['ref'],
      dataAttributes: [rootDataAttribute, { attribute: 'data-state', appliedWhen: 'Always', purpose: '`open` while the navigation menu is open, else `closed`. Emitted by Spar.' }],
    },
  ],
};
