import type { JSX } from 'react';
import Link from '@docusaurus/Link';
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
      body: `${componentCount} typed React 19 components with a compound API, built-in RTL, and theming through tokens.`,
      to: '/docs/',
      cta: 'Browse components',
    },
    {
      label: 'Headless',
      name: 'Takeoff Headless',
      packageName: '@turkish-technology/spar',
      version: productVersions.headless,
      body: 'Unstyled primitives that own behavior and accessibility. The core React Spar is built on, usable on its own.',
      to: '/headless/',
      cta: 'Explore primitives',
    },
    {
      label: 'Tokens',
      name: 'Design tokens',
      packageName: '@takeoff-design/tokens',
      version: productVersions.tokens,
      body: 'Color, spacing, radius, and elevation as CSS custom properties. Rebrand or theme at the token layer.',
      to: '/docs/foundations/theming',
      cta: 'Theming guide',
    },
    {
      label: 'Icons',
      name: 'Takeoff Icons',
      packageName: '@takeoff-icons/react',
      version: productVersions.icons,
      body: 'The Takeoff icon set with searchable gallery, variants, and a changelog for every release.',
      to: '/icons/gallery',
      cta: 'Open gallery',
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
          <span className={styles.eyebrow}>Ecosystem</span>
          <h2 id="runway-ecosystem-title" className={styles.title}>
            One design system, every layer you need.
          </h2>
          <p className={styles.lede}>
            Components, headless primitives, tokens, and icons are released from the same repository and documented on this site. Use the whole stack, or only the layer that fits.
          </p>
        </div>
        <div className={styles.pillars}>
          {products.map(product => (
            <Link key={product.label} to={product.to} className={styles.pillar}>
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
