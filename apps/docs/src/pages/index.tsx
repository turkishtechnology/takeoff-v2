import type { JSX } from 'react';
import { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import { useRunwaySurface } from '@site/src/hooks/useRunwaySurface';

import HeroRunway from '@site/src/pages/landing/HeroRunway';
import ComponentGrid from '@site/src/pages/landing/ComponentGrid';
import ValueRow from '@site/src/pages/landing/ValueRow';
import OneSurface from '@site/src/pages/landing/OneSurface';
import Ecosystem from '@site/src/pages/landing/Ecosystem';
import InstallBlock from '@site/src/pages/landing/InstallBlock';
import TypeScriptBand from '@site/src/pages/landing/TypeScriptBand';
import ClosingCTA from '@site/src/pages/landing/ClosingCTA';
import FooterRunway from '@site/src/pages/landing/FooterRunway';

export default function Home(): JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  useRunwaySurface();

  return (
    <Layout
      title={siteConfig.title}
      description={translate({
        id: 'landing.meta.description',
        message:
          'Documentation for the Takeoff design system on the web: @takeoff-ui/react-spar components, Takeoff Headless primitives, design tokens, icons, and AI assistant skills.',
        description: 'Meta description of the home page (search results and link previews)',
      })}
      noFooter
    >
      <main data-runway-landing="true">
        <HeroRunway />
        <ComponentGrid />
        <ValueRow />
        <OneSurface />
        <Ecosystem />
        <InstallBlock />
        <TypeScriptBand />
        <ClosingCTA />
        <FooterRunway />
      </main>
    </Layout>
  );
}
