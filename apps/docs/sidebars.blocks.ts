import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  blocksSidebar: [
    'intro',
    'usage',
    {
      type: 'category',
      label: 'Guides',
      collapsed: false,
      items: ['guides/aviation', 'guides/copy'],
    },
    {
      type: 'category',
      label: 'Flight ops',
      collapsed: false,
      items: ['flight-ops/flight-list-sidebar', 'flight-ops/flight-progress-header'],
    },
    {
      type: 'category',
      label: 'Ground ops',
      collapsed: false,
      items: ['ground-ops/turnaround-panel'],
    },
  ],
};

export default sidebars;
