import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  blocksSidebar: [
    'intro',
    'usage',
    {
      type: 'category',
      label: 'Flight ops',
      collapsed: false,
      items: ['flight-ops/flight-progress-header'],
    },
  ],
};

export default sidebars;
