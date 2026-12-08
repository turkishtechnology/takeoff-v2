import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

import { componentDocs } from './sidebars.components';

const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    {
      type: 'category',
      label: 'Getting started',
      collapsed: false,
      items: ['intro', 'installation', 'migration-v1', 'ai-assistants'],
    },
    {
      type: 'category',
      label: 'Foundations',
      collapsed: false,
      items: ['foundations/theming', 'foundations/composition-styling', 'foundations/right-to-left'],
    },
    {
      type: 'category',
      label: 'Components',
      collapsed: false,
      items: componentDocs,
    },
    {
      type: 'category',
      label: 'Forms',
      collapsed: false,
      items: ['forms/react-hook-form', 'forms/tanstack-form'],
    },
  ],
};

export default sidebars;
