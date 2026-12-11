import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import { Highlight, type PrismTheme } from 'prism-react-renderer';
import { useState, type JSX } from 'react';
import { DocumentSearchIconOutlinedRounded } from '@takeoff-icons/react/document-search';
import { OpenIconOutlinedRounded } from '@takeoff-icons/react/open';
import styles from './OneSurface.module.css';

// Spar's docs are part of this site now (Takeoff Headless).
const SPAR_DOCS_PATH = '/headless/';
const TAKEOFF_UI_CORE_URL = 'https://takeoffui.com';

/* ── Framework icons (inline SVG) ─────────────────────────────────── */

function ReactIcon(): JSX.Element {
  return (
    <svg viewBox="-11.5 -10.2 23 20.4" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="0" cy="0" r="2.05" fill="#61DAFB" />
      <g stroke="#61DAFB" strokeWidth="1" fill="none">
        <ellipse rx="11" ry="4.2" />
        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
      </g>
    </svg>
  );
}

function StencilIcon(): JSX.Element {
  return (
    <svg viewBox="0 0 28 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        fill="currentColor"
        d="M17.4167 16.8792C19.157 16.8792 20.067 18.9479 18.891 20.2306L16.0301 23.3515C15.6513 23.7647 15.1164 24 14.5558 24H7.94059C6.20508 24 5.29323 21.941 6.4596 20.6559L9.29206 17.535C9.67114 17.1173 10.209 16.8792 10.773 16.8792H17.4167ZM25.1214 8.43952C26.8613 8.43952 27.7714 10.5077 26.596 11.7906L23.7365 14.9116C23.3576 15.3251 22.8226 15.5605 22.2618 15.5605H2.87797C1.138 15.5605 0.227897 13.4923 1.40333 12.2094L4.2628 9.08843C4.64164 8.67496 5.17666 8.43952 5.73744 8.43952H25.1214ZM20.0421 0C21.7801 0 22.691 2.06422 21.5194 3.34809L18.6717 6.46894C18.2927 6.88422 17.7565 7.12084 17.1943 7.12084H10.5727C8.83397 7.12084 7.92339 5.05519 9.09634 3.77166L11.9483 0.650814C12.3272 0.236187 12.863 0 13.4247 0H20.0421Z"
      />
    </svg>
  );
}

function TakeoffCoreIcon(): JSX.Element {
  return (
    <span className={styles.coreIcon} aria-hidden="true">
      <StencilIcon />
    </span>
  );
}

/* ── Syntax-highlight theme (matches existing runway palette) ─────── */

const CODE_THEME: PrismTheme = {
  plain: {
    color: 'var(--runway-ink-dim)',
    backgroundColor: 'transparent',
  },
  styles: [
    { types: ['comment', 'prolog', 'doctype', 'cdata'], style: { color: 'var(--runway-ink-ghost)', fontStyle: 'italic' } },
    { types: ['keyword', 'operator'], style: { color: 'var(--runway-syntax-keyword)' } },
    { types: ['string', 'attr-value'], style: { color: 'var(--runway-syntax-string)' } },
    { types: ['function', 'class-name'], style: { color: 'var(--runway-syntax-function)' } },
    { types: ['tag'], style: { color: 'var(--runway-syntax-tag)' } },
    { types: ['attr-name'], style: { color: 'var(--runway-accent-cyan)' } },
    { types: ['punctuation'], style: { color: 'var(--runway-ink-dim)' } },
  ],
};

/* ── Code samples (plain source) ──────────────────────────────────── */

const SPAR_SOURCE = `// Headless core — behavior + a11y, bring your own styles.
import { Accordion } from '@turkish-technology/spar';

export function FareDetails() {
  return (
    <Accordion defaultValue="baggage">
      <Accordion.Item value="baggage">
        <Accordion.Header>
          <Accordion.Trigger>Baggage allowance</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content>
          Cabin and checked bag limits per fare family.
        </Accordion.Content>
      </Accordion.Item>
    </Accordion>
  );
}`;

const TAKEOFF_UI_SOURCE = `<!-- Framework-agnostic web components. -->
<!-- Drop into any React, Vue, or Angular app. -->

<tk-accordion default-value="baggage">
  <tk-accordion-item value="baggage">
    <tk-accordion-header>
      <tk-accordion-trigger>Baggage allowance</tk-accordion-trigger>
    </tk-accordion-header>
    <tk-accordion-content>
      Cabin and checked bag limits per fare family.
    </tk-accordion-content>
  </tk-accordion-item>
</tk-accordion>`;

const REACT_SPAR_SOURCE = `// React wrapper — typed props, variants, theming defaults.
import { Accordion } from '@takeoff-ui/react-spar';

export function FareDetails() {
  return (
    <Accordion defaultValue="baggage">
      <Accordion.Item value="baggage">
        <Accordion.Header>
          <Accordion.Trigger>Baggage allowance</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content>
          Cabin and checked bag limits per fare family.
        </Accordion.Content>
      </Accordion.Item>
    </Accordion>
  );
}`;

/* ── Sample metadata ──────────────────────────────────────────────── */

type SampleKey = 'spar' | 'takeoff-ui' | 'react-spar';

interface SampleMeta {
  label: string;
  filename: string;
  badge: string;
  language: string;
  source: string;
}

const SAMPLE_META: Record<SampleKey, SampleMeta> = {
  'spar': {
    label: 'Spar',
    filename: 'FareDetails.tsx',
    badge: 'TSX',
    language: 'tsx',
    source: SPAR_SOURCE,
  },
  'takeoff-ui': {
    label: 'Takeoff UI (WC)',
    filename: 'fare-details.html',
    badge: 'HTML',
    language: 'markup',
    source: TAKEOFF_UI_SOURCE,
  },
  'react-spar': {
    label: 'React-Spar',
    filename: 'FareDetails.tsx',
    badge: 'TSX',
    language: 'tsx',
    source: REACT_SPAR_SOURCE,
  },
};

const SAMPLE_ORDER: SampleKey[] = ['spar', 'takeoff-ui', 'react-spar'];

function CodeSample({ source, language }: { source: string; language: string }): JSX.Element {
  return (
    <Highlight theme={CODE_THEME} code={source} language={language}>
      {({ tokens, getLineProps, getTokenProps }) => (
        <pre>
          {tokens.map((line, i) => (
            <div key={i} {...getLineProps({ line })}>
              {line.map((token, j) => (
                <span key={j} {...getTokenProps({ token })} />
              ))}
            </div>
          ))}
        </pre>
      )}
    </Highlight>
  );
}

/* ── Section ──────────────────────────────────────────────────────── */

export default function OneSurface(): JSX.Element {
  const [active, setActive] = useState<SampleKey>('react-spar');
  const meta = SAMPLE_META[active];

  return (
    <section className={styles.section} aria-labelledby="runway-surface-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <span className={styles.eyebrow}>
            {translate({ id: 'landing.surface.eyebrow', message: 'One system, three entry points', description: 'Eyebrow of the "one surface" section on the landing page' })}
          </span>
          <h2 id="runway-surface-title" className={styles.title}>
            {translate({
              id: 'landing.surface.title.line1',
              message: 'React ergonomics.',
              description: 'Title of the "one surface" section on the landing page, line 1 of 2. Whole title: "React ergonomics. | System-level consistency."',
            })}
            <br />
            {translate({
              id: 'landing.surface.title.line2',
              message: 'System-level consistency.',
              description: 'Title of the "one surface" section on the landing page, line 2 of 2. Whole title: "React ergonomics. | System-level consistency."',
            })}
          </h2>
          <p className={styles.lede}>
            <Translate
              id="landing.surface.lede"
              description="Paragraph of the one-surface section on the landing page; {sparPackage} and {reactPackage} are package names in code style, {takeoffUiCore} is the bold product name Takeoff UI Core"
              values={{
                sparPackage: <code>@turkish-technology/spar</code>,
                takeoffUiCore: <strong>Takeoff UI Core</strong>,
                reactPackage: <code>@takeoff-ui/react-spar</code>,
              }}
            >
              {
                'Same design system, three surfaces. {sparPackage} is the headless core, {takeoffUiCore} ships framework-agnostic web components, and {reactPackage} is the typed React wrapper — pick the layer that fits your stack.'
              }
            </Translate>
          </p>

          <div className={styles.pills}>
            <span className={`${styles.pill} ${styles.pillActive}`}>
              <span className={styles.pillIcon}>
                <ReactIcon />
              </span>
              React-Spar
            </span>

            <Link to={SPAR_DOCS_PATH} className={`${styles.pill} ${styles.pillLink}`}>
              <span className={styles.pillIcon}>
                <DocumentSearchIconOutlinedRounded />
              </span>
              Spar
            </Link>

            <a href={TAKEOFF_UI_CORE_URL} className={`${styles.pill} ${styles.pillLink}`} target="_blank" rel="noreferrer noopener">
              <TakeoffCoreIcon />
              Takeoff UI Core
              <OpenIconOutlinedRounded className={styles.arrowIcon} />
            </a>
          </div>
        </div>

        <div className={styles.editor}>
          <div className={styles.editorChrome}>
            <div className={styles.editorDots} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <span className={styles.editorFilename}>{meta.filename}</span>
            <div
              role="tablist"
              aria-label={translate({
                id: 'landing.surface.tabsLabel',
                message: 'Ecosystem layer',
                description: 'Accessible name of the code sample tabs (Spar, Takeoff UI, React-Spar) on the landing page',
              })}
              className={styles.editorTabs}
            >
              {SAMPLE_ORDER.map(key => {
                const entry = SAMPLE_META[key];
                const selected = active === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    id={`surface-tab-${key}`}
                    aria-selected={selected}
                    aria-controls="surface-panel"
                    className={`${styles.editorTab} ${selected ? styles.editorTabActive : ''}`}
                    onClick={() => setActive(key)}
                  >
                    {entry.label}
                  </button>
                );
              })}
            </div>
            <span className={styles.editorBadge}>{meta.badge}</span>
          </div>
          <div id="surface-panel" role="tabpanel" aria-labelledby={`surface-tab-${active}`} className={styles.editorBody}>
            <CodeSample source={meta.source} language={meta.language} />
          </div>
        </div>
      </div>
    </section>
  );
}
