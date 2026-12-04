/**
 * API table source-of-truth for the MegaMenu docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * API block of the sibling `mega-menu.mdx` whenever this file or
 * `packages/react-spar/src/components/mega-menu/types.ts` changes.
 */

const megaMenuTypesFile = 'packages/react-spar/src/components/mega-menu/types.ts';
const sparMegaMenuDocsUrl = 'https://v2.takeoffui.com/headless/docs/Components/MegaMenu';

const rootDataAttribute = {
  attribute: 'data-slot="root"',
  appliedWhen: 'Always',
  purpose: 'Stable selector for wrapper styling on the root slot.',
};

const stateDataAttribute = {
  attribute: 'data-state',
  appliedWhen: 'Always',
  purpose: '`open` while the item panel is open, else `closed`. Emitted by Spar.',
};

const part = (typeName, displayName, headingBase, dataAttributes = [rootDataAttribute]) => ({
  sourceFile: megaMenuTypesFile,
  typeName,
  displayName,
  headingBase,
  prependPropNames: ['children'],
  appendPropNames: ['className'],
  skipPropNames: ['ref'],
  dataAttributes,
});

export default {
  components: [
    {
      ...part('MegaMenuProps', 'MegaMenu', 'mega-menu', [
        rootDataAttribute,
        { attribute: 'data-size', appliedWhen: 'Always', purpose: 'Reflects `size`; sets trigger, link and tab sizing.' },
        { attribute: 'data-orientation', appliedWhen: 'Always', purpose: 'Reflects `orientation`. Emitted by Spar.' },
        { attribute: 'data-state', appliedWhen: 'Always', purpose: '`open` while any panel is open, else `closed`. Emitted by Spar.' },
        { attribute: 'data-disabled', appliedWhen: 'When `disabled` is true.', purpose: 'Whole menu is inert. Emitted by Spar.' },
      ]),
      sparDocsUrl: sparMegaMenuDocsUrl,
      sparDocsLabel: 'Spar MegaMenu docs',
    },
    part('MegaMenuListProps', 'MegaMenu.List', 'mega-menu-list', [
      rootDataAttribute,
      { attribute: 'data-orientation', appliedWhen: 'Always', purpose: 'Mirrors the root `orientation`. Emitted by Spar.' },
    ]),
    part('MegaMenuItemProps', 'MegaMenu.Item', 'mega-menu-item', [rootDataAttribute, stateDataAttribute]),
    part('MegaMenuTriggerProps', 'MegaMenu.Trigger', 'mega-menu-trigger', [
      rootDataAttribute,
      stateDataAttribute,
      { attribute: 'data-disabled', appliedWhen: 'When the item or menu is disabled.', purpose: 'Disabled styling. Emitted by Spar.' },
      { attribute: 'data-slot="content"', appliedWhen: 'When `startContent` is set.', purpose: 'Wraps the leading icon.' },
      { attribute: 'data-slot="label"', appliedWhen: 'Always', purpose: 'Wraps the trigger text.' },
      { attribute: 'data-slot="indicator"', appliedWhen: 'Always', purpose: 'The chevron; rotates while open.' },
    ]),
    part('MegaMenuContentProps', 'MegaMenu.Content', 'mega-menu-content', [rootDataAttribute, stateDataAttribute]),
    part('MegaMenuLinkProps', 'MegaMenu.Link', 'mega-menu-link', [
      rootDataAttribute,
      { attribute: 'data-active', appliedWhen: 'When `active` is true.', purpose: 'Current page (with `aria-current="page"`). Emitted by Spar.' },
      { attribute: 'data-disabled', appliedWhen: 'When `disabled` is true.', purpose: 'Disabled styling; `href` is dropped. Emitted by Spar.' },
      { attribute: 'data-slot="content"', appliedWhen: 'When `startContent` / `endContent` is set.', purpose: 'Wraps the icon; `data-position` is `start` or `end`.' },
      { attribute: 'data-slot="body"', appliedWhen: 'Always', purpose: 'Wraps the label and the optional description.' },
    ]),
    part('MegaMenuSidebarProps', 'MegaMenu.Sidebar', 'mega-menu-sidebar', [
      rootDataAttribute,
      { attribute: 'data-variant', appliedWhen: 'Always', purpose: 'Reflects `variant` (sidebar surface).' },
    ]),
    part('MegaMenuTabsProps', 'MegaMenu.Tabs', 'mega-menu-tabs'),
    part('MegaMenuTabListProps', 'MegaMenu.TabList', 'mega-menu-tab-list'),
    part('MegaMenuTabProps', 'MegaMenu.Tab', 'mega-menu-tab', [
      rootDataAttribute,
      { attribute: 'data-state', appliedWhen: 'Always', purpose: '`active` for the selected category, else `inactive`. Emitted by Spar.' },
      { attribute: 'data-slot="indicator"', appliedWhen: 'Always', purpose: 'The trailing chevron, shown while selected.' },
    ]),
    part('MegaMenuTabPanelProps', 'MegaMenu.TabPanel', 'mega-menu-tab-panel'),
    part('MegaMenuMediaProps', 'MegaMenu.Media', 'mega-menu-media', [
      rootDataAttribute,
      { attribute: 'data-placement', appliedWhen: 'Always', purpose: 'Reflects `placement` (image position).' },
    ]),
    part('MegaMenuBodyProps', 'MegaMenu.Body', 'mega-menu-body'),
    part('MegaMenuTitleProps', 'MegaMenu.Title', 'mega-menu-title'),
    part('MegaMenuDescriptionProps', 'MegaMenu.Description', 'mega-menu-description'),
    part('MegaMenuGridProps', 'MegaMenu.Grid', 'mega-menu-grid', [rootDataAttribute, { attribute: 'data-columns', appliedWhen: 'Always', purpose: 'Reflects `columns`.' }]),
    part('MegaMenuGroupProps', 'MegaMenu.Group', 'mega-menu-group'),
    part('MegaMenuGroupTitleProps', 'MegaMenu.GroupTitle', 'mega-menu-group-title', [
      rootDataAttribute,
      { attribute: 'data-variant', appliedWhen: 'Always', purpose: 'Reflects `variant`.' },
    ]),
    part('MegaMenuCardProps', 'MegaMenu.Card', 'mega-menu-card', [
      rootDataAttribute,
      { attribute: 'data-slot="image"', appliedWhen: 'When `image` is set.', purpose: 'The card image.' },
      { attribute: 'data-slot="body"', appliedWhen: 'Always', purpose: 'Wraps the card text.' },
    ]),
  ],
};
