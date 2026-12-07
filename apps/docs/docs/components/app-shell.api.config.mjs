/**
 * API table source-of-truth for the AppShell docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * API block of the sibling `app-shell.mdx` whenever this file or
 * `packages/react-spar/src/components/app-shell/types.ts` changes.
 */

const appShellTypesFile = 'packages/react-spar/src/components/app-shell/types.ts';

const rootDataAttribute = {
  attribute: 'data-slot="root"',
  appliedWhen: 'Always',
  purpose: 'Stable selector for wrapper styling on the root slot.',
};

const part = (typeName, displayName, headingBase, extra = []) => ({
  sourceFile: appShellTypesFile,
  typeName,
  displayName,
  headingBase,
  prependPropNames: ['children'],
  appendPropNames: ['className'],
  skipPropNames: ['ref'],
  dataAttributes: [rootDataAttribute, ...extra],
});

export default {
  components: [
    part('AppShellProps', 'AppShell', 'app-shell', [
      { attribute: 'data-layout', appliedWhen: 'Always', purpose: 'Reflects `layout`: which of the header and the sidebar runs edge to edge.' },
      { attribute: 'data-slot="skipLink"', appliedWhen: 'When `AppShell.Main` is rendered.', purpose: 'The skip link, shown only while focused.' },
    ]),
    part('AppShellHeaderProps', 'AppShell.Header', 'app-shell-header'),
    part('AppShellSidebarProps', 'AppShell.Sidebar', 'app-shell-sidebar', [
      { attribute: 'data-slot="overlay"', appliedWhen: 'Below 905px of viewport width.', purpose: 'The drawer overlay (a `Drawer.Overlay`).' },
      { attribute: 'data-slot="drawer"', appliedWhen: 'Below 905px of viewport width.', purpose: 'The drawer panel holding the sidebar (a `Drawer.Panel`).' },
    ]),
    part('AppShellMainProps', 'AppShell.Main', 'app-shell-main'),
    part('AppShellSidebarTriggerProps', 'AppShell.SidebarTrigger', 'app-shell-sidebar-trigger', [
      { attribute: 'data-state', appliedWhen: 'Always', purpose: '`open` while the drawer is open, else `closed`. Emitted by Spar.' },
    ]),
  ],
};
