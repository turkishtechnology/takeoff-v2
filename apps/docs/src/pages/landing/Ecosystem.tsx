import type { JSX } from 'react';
import Link from '@docusaurus/Link';
import { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import styles from './Ecosystem.module.css';

interface Product {
  label: string;
  name: string;
  packageName: string;
  version: string;
  body: string;
  to: string;
  cta: string;
}

export default function Ecosystem(): JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const { componentCount, productVersions } = siteConfig.customFields as {
    componentCount: number;
    productVersions: { react: string; headless: string; icons: string; tokens: string };
  };

  const products: Product[] = [
    {
      label: 'React',
      name: 'React Spar',
      packageName: '@takeoff-ui/react-spar',
      version: productVersions.react,
      body: translate(
        {
          id: 'landing.ecosystem.react.body',
          message: '{count} typed React 19 components with a compound API, built-in RTL, and theming through tokens.',
          description: 'Card body for the React package on the landing ecosystem section; {count} is the number of components',
        },
        { count: componentCount },
      ),
      to: '/docs/',
      cta: translate({ id: 'landing.ecosystem.react.cta', message: 'Browse components', description: 'Link text of the React package card on the landing ecosystem section' }),
    },
    {
      label: 'Headless',
      name: 'Takeoff Headless',
      packageName: '@turkish-technology/spar',
      version: productVersions.headless,
      body: translate({
        id: 'landing.ecosystem.headless.body',
        message: 'Unstyled primitives that own behavior and accessibility. The core React Spar is built on, usable on its own.',
        description: 'Card body for Takeoff Headless on the landing ecosystem section',
      }),
      to: '/headless/',
      cta: translate({
        id: 'landing.ecosystem.headless.cta',
        message: 'Explore primitives',
        description: 'Link text of the Takeoff Headless card on the landing ecosystem section',
      }),
    },
    {
      label: translate({ id: 'landing.ecosystem.tokens.label', message: 'Tokens', description: 'Small label of the design tokens card on the landing ecosystem section' }),
      name: translate({ id: 'landing.ecosystem.tokens.name', message: 'Design tokens', description: 'Title of the design tokens card on the landing ecosystem section' }),
      packageName: '@takeoff-design/tokens',
      version: productVersions.tokens,
      body: translate({
        id: 'landing.ecosystem.tokens.body',
        message: 'Color, spacing, radius, and elevation as CSS custom properties. Rebrand or theme at the token layer.',
        description: 'Card body for design tokens on the landing ecosystem section',
      }),
      to: '/docs/foundations/theming',
      cta: translate({ id: 'landing.ecosystem.tokens.cta', message: 'Theming guide', description: 'Link text of the design tokens card on the landing ecosystem section' }),
    },
    {
      label: translate({ id: 'landing.ecosystem.icons.label', message: 'Icons', description: 'Small label of the Takeoff Icons card on the landing ecosystem section' }),
      name: 'Takeoff Icons',
      packageName: '@takeoff-icons/react',
      version: productVersions.icons,
      body: translate({
        id: 'landing.ecosystem.icons.body',
        message: 'The Takeoff icon set with searchable gallery, variants, and a changelog for every release.',
        description: 'Card body for Takeoff Icons on the landing ecosystem section',
      }),
      to: '/icons/gallery',
      cta: translate({ id: 'landing.ecosystem.icons.cta', message: 'Open gallery', description: 'Link text of the Takeoff Icons card on the landing ecosystem section' }),
    },
  ];

  return (
    <section className={styles.band} aria-labelledby="runway-ecosystem-title">
      <div className={styles.bandRings} aria-hidden="true">
        <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
          <circle cx="200" cy="200" r="196" />
          <circle cx="200" cy="200" r="150" />
          <circle cx="200" cy="200" r="100" />
          <circle cx="200" cy="200" r="60" />
        </svg>
      </div>
      <div className={styles.inner}>
        <div className={styles.head}>
          <span className={styles.eyebrow}>
            {translate({ id: 'landing.ecosystem.eyebrow', message: 'Ecosystem', description: 'Eyebrow of the ecosystem section on the landing page' })}
          </span>
          <h2 id="runway-ecosystem-title" className={styles.title}>
            {translate({ id: 'landing.ecosystem.title', message: 'One design system, every layer you need.', description: 'Title of the ecosystem section on the landing page' })}
          </h2>
          <p className={styles.lede}>
            {translate({
              id: 'landing.ecosystem.lede',
              message:
                'Components, headless primitives, tokens, and icons are released from the same repository and documented on this site. Use the whole stack, or only the layer that fits.',
              description: 'Paragraph of the ecosystem section on the landing page',
            })}
          </p>
        </div>
        <div className={styles.pillars}>
          {products.map(product => (
            <Link key={product.packageName} to={product.to} className={styles.pillar}>
              <span className={styles.pillarLabel}>
                {product.label} · v{product.version}
              </span>
              <h3 className={styles.pillarVerb}>{product.name}</h3>
              <p className={styles.pillarPackage}>{product.packageName}</p>
              <p className={styles.pillarAphorism}>{product.body}</p>
              <span className={styles.pillarLink}>{product.cta}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
