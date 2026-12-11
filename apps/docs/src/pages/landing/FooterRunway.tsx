import type { JSX } from 'react';
import Link from '@docusaurus/Link';
import { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import styles from './FooterRunway.module.css';

const TAKEOFF_PATH =
  'M64.24 0H35.04C25.36 0 16.6 3.92 10.26 10.26C3.92 16.6 0 25.36 0 35.04C0 54.39 15.69 70.08 35.04 70.08C54.39 70.08 70.08 54.39 70.08 35.04V5.84C70.08 2.62 67.46 0 64.24 0ZM51.56 51.56C47.33 55.79 41.49 58.4 35.04 58.4C22.13 58.4 11.68 47.95 11.68 35.04C11.68 28.59 14.29 22.75 18.52 18.52C22.75 14.29 28.59 11.68 35.04 11.68C41.49 11.68 47.33 14.29 51.56 18.52C55.79 22.75 58.4 28.59 58.4 35.04C58.4 41.49 55.79 47.33 51.56 51.56Z';

interface ColumnLink {
  label: string;
  href: string;
  external?: boolean;
}

interface Column {
  id: string;
  title: string;
  links: ColumnLink[];
}

// Built on each render, so the labels are in the language being read.
const getColumns = (): Column[] => [
  {
    id: 'product',
    title: translate({ id: 'footer.product.title', message: 'Product', description: 'Footer column heading' }),
    links: [
      { label: translate({ id: 'footer.product.components', message: 'Components', description: 'Footer link to the component docs' }), href: '/docs/' },
      { label: 'Headless', href: '/headless/' },
      { label: translate({ id: 'footer.product.icons', message: 'Icons', description: 'Footer link to the Takeoff Icons gallery' }), href: '/icons/gallery' },
      { label: translate({ id: 'footer.product.changelog', message: 'Changelog', description: 'Footer link to the changelog' }), href: '/changelog' },
    ],
  },
  {
    id: 'developers',
    title: translate({ id: 'footer.developers.title', message: 'Developers', description: 'Footer column heading' }),
    links: [
      { label: translate({ id: 'footer.developers.docs', message: 'Docs', description: 'Footer link to the docs' }), href: '/docs/' },
      { label: translate({ id: 'footer.developers.installation', message: 'Installation', description: 'Footer link to the installation guide' }), href: '/docs/installation' },
      {
        label: translate({ id: 'footer.developers.rightToLeft', message: 'Right-to-left', description: 'Footer link to the right-to-left guide' }),
        href: '/docs/foundations/right-to-left',
      },
      { label: translate({ id: 'footer.developers.aiAssistants', message: 'AI assistants', description: 'Footer link to the AI assistants page' }), href: '/docs/ai-assistants' },
      {
        label: translate({ id: 'footer.developers.migratingFromV1', message: 'Migrating from v1', description: 'Footer link to the v1 migration guide' }),
        href: '/docs/migration-v1',
      },
      { label: 'GitHub', href: 'https://github.com/turkishtechnology/takeoff-v2', external: true },
    ],
  },
  {
    id: 'community',
    title: translate({ id: 'footer.community.title', message: 'Community', description: 'Footer column heading' }),
    links: [
      {
        label: translate({ id: 'footer.community.discussions', message: 'Discussions', description: 'Footer link to GitHub Discussions' }),
        href: 'https://github.com/turkishtechnology/takeoff-v2/discussions',
        external: true,
      },
      { label: 'NPM', href: 'https://www.npmjs.com/package/@takeoff-ui/react-spar', external: true },
    ],
  },
  {
    id: 'company',
    title: translate({ id: 'footer.company.title', message: 'Company', description: 'Footer column heading' }),
    links: [{ label: 'Turkish Technology', href: 'https://turkishtechnology.com', external: true }],
  },
];

const COORDINATES = '41.01°N 28.97°E';

export default function FooterRunway(): JSX.Element {
  const { i18n } = useDocusaurusContext();
  // After right-to-left text the coordinates' digits would be reordered, so isolate them there.
  const rtl = i18n.localeConfigs[i18n.currentLocale]?.direction === 'rtl';
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <Link to="/" className={styles.brand} aria-label="Takeoff Spar">
              <span className={styles.brandLogo} aria-hidden="true">
                <svg viewBox="0 0 71 71" xmlns="http://www.w3.org/2000/svg">
                  <path d={TAKEOFF_PATH} />
                </svg>
              </span>
              Takeoff Spar
            </Link>
            <p className={styles.tagline}>
              {translate({
                id: 'footer.tagline',
                message: 'React component docs for the Takeoff design system on Spar primitives. Token-driven, compound-first, Apache-2.0 licensed.',
                description: 'Footer tagline under the logo',
              })}
            </p>
          </div>

          {getColumns().map(col => (
            <div key={col.id} className={styles.column}>
              <h4>{col.title}</h4>
              <ul>
                {col.links.map(l => (
                  <li key={l.href}>
                    {l.external ? (
                      <a href={l.href} target="_blank" rel="noreferrer noopener">
                        {l.label} ↗
                      </a>
                    ) : (
                      <Link to={l.href}>{l.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className={styles.bottom}>
          <span>
            {translate(
              {
                id: 'footer.copyright',
                message: '© {year} TURKISH TECHNOLOGY · APACHE-2.0 LICENSE',
                description: 'Footer copyright line, shown in capitals; {year} is the current year; keep "TURKISH TECHNOLOGY" and "APACHE-2.0"',
              },
              { year: new Date().getFullYear() },
            )}
          </span>
          <span>
            {translate({ id: 'footer.builtIn', message: 'BUILT IN ISTANBUL', description: 'Footer line shown in capitals, followed by the coordinates of Istanbul' })} ·{' '}
            {rtl ? <bdi>{COORDINATES}</bdi> : COORDINATES}
          </span>
        </div>
      </div>
    </footer>
  );
}
