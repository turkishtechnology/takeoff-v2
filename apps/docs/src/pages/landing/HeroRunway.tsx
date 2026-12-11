import { useState, type JSX } from 'react';
import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import TakeoffLogo3D from '@site/src/components/TakeoffLogo3D';
import { ArrowRightIconOutlinedRounded } from '@takeoff-icons/react/arrow-right';
import { CheckIconOutlinedRounded } from '@takeoff-icons/react/check';
import { CopyIconOutlinedRounded } from '@takeoff-icons/react/copy';
import { OpenIconOutlinedRounded } from '@takeoff-icons/react/open';
import styles from './HeroRunway.module.css';

const INSTALL_CMD = 'pnpm add @takeoff-ui/react-spar';
const GITHUB_REPO_URL = 'https://github.com/turkishtechnology/takeoff-v2';

function GitHubIcon(): JSX.Element {
  return (
    <svg className={styles.arrowIcon} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.27-1.68-1.27-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.68 1.25 3.34.95.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.18 1.18a11 11 0 0 1 2.89-.39c.98 0 1.96.13 2.89.39 2.21-1.49 3.18-1.18 3.18-1.18.62 1.58.23 2.75.11 3.04.73.81 1.18 1.84 1.18 3.1 0 4.42-2.7 5.4-5.26 5.68.41.35.77 1.04.77 2.1 0 1.51-.01 2.73-.01 3.1 0 .31.21.68.8.56A11.52 11.52 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
    </svg>
  );
}

export default function HeroRunway(): JSX.Element {
  const [copied, setCopied] = useState(false);
  const { siteConfig } = useDocusaurusContext();
  const { componentCount, productVersions } = siteConfig.customFields as { componentCount: number; productVersions: { react: string } };

  const onCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // noop
    }
  };

  return (
    <section className={styles.hero} aria-labelledby="runway-hero-headline">
      <div className={styles.inner}>
        {/* Copy ---------------------------------------------------- */}
        <div className={styles.copy}>
          <Link to="/changelog" className={styles.releasePill}>
            <span className={styles.releaseBadge}>CHANGELOG</span>
            <span>
              {translate({
                id: 'landing.react.hero.releasePill',
                message: 'Release notes, shipped components, and notable updates →',
                description: 'Landing hero pill that links to the changelog; keep the trailing arrow',
              })}
            </span>
          </Link>

          <h1 id="runway-hero-headline" className={styles.headline}>
            <span className={styles.line}>
              {translate({
                id: 'landing.react.hero.headline.line1',
                message: 'The React surface',
                description:
                  'Landing hero headline, part 1 of 3. Whole sentence: "The React surface | for the [Takeoff] | design system." Parts render in order on separate lines; "Takeoff" is fixed between parts 2 and 3.',
              })}
            </span>
            <span className={styles.line}>
              {translate({
                id: 'landing.react.hero.headline.line2',
                message: 'for the',
                description:
                  'Landing hero headline, part 2 of 3, followed by the accented word "Takeoff". Whole sentence: "The React surface | for the [Takeoff] | design system."',
              })}{' '}
              <span className={styles.accent}>Takeoff</span>
            </span>
            <span className={styles.line}>
              <span className={styles.highlight}>
                {translate({
                  id: 'landing.react.hero.headline.line3',
                  message: 'design system.',
                  description: 'Landing hero headline, part 3 of 3 (highlighted), right after "Takeoff". Whole sentence: "The React surface | for the [Takeoff] | design system."',
                })}
              </span>
            </span>
          </h1>

          <p className={styles.subhead}>
            <Translate
              id="landing.react.hero.subhead"
              description="Landing hero paragraph; {packageName} is the bold package name @takeoff-ui/react-spar"
              values={{ packageName: <strong>@takeoff-ui/react-spar</strong> }}
            >
              {
                '{packageName} brings Spar primitives, Takeoff design tokens, and a stable compound API together in one React 19 library. It is built to theme cleanly, compose predictably, and stay understandable as the component set grows.'
              }
            </Translate>
          </p>

          <div className={styles.ctaRow}>
            <Link to="/docs/installation" className={styles.ctaPrimary}>
              {translate({ id: 'landing.react.hero.getStarted', message: 'Get started', description: 'Landing hero primary button to the installation guide' })}
              <ArrowRightIconOutlinedRounded aria-hidden="true" height={20} width={20} />
            </Link>
            <a href={GITHUB_REPO_URL} className={styles.ctaGhost} target="_blank" rel="noreferrer">
              <GitHubIcon />
              {translate({ id: 'landing.react.hero.viewOnGitHub', message: 'View on GitHub', description: 'Landing hero button that opens the GitHub repository' })}
              <OpenIconOutlinedRounded aria-hidden="true" height={20} width={20} />
            </a>
          </div>

          <div
            className={styles.install}
            role="group"
            aria-label={translate({
              id: 'landing.react.hero.installCommand',
              message: 'Install command',
              description: 'Accessible name of the install command box in the landing hero',
            })}
          >
            <span className={styles.installPrompt}>$</span>
            <code className={styles.installCmd}>{INSTALL_CMD}</code>
            <button
              type="button"
              className={styles.installCopy}
              onClick={onCopy}
              data-copied={copied ? 'true' : 'false'}
              aria-label={
                copied
                  ? translate({ id: 'landing.react.hero.copied', message: 'Copied', description: 'Accessible name of the hero copy button after copying' })
                  : translate({
                      id: 'landing.react.hero.copyInstallCommand',
                      message: 'Copy install command',
                      description: 'Accessible name of the hero button that copies the install command',
                    })
              }
            >
              {copied ? <CheckIconOutlinedRounded aria-hidden="true" height={20} width={20} /> : <CopyIconOutlinedRounded aria-hidden="true" height={20} width={20} />}
            </button>
          </div>

          <dl className={styles.stats}>
            <div>
              <dt className={styles.statValue}>{componentCount}</dt>
              <dd className={styles.statLabel}>
                {translate({ id: 'landing.react.hero.statComponents', message: 'Components', description: 'Landing hero stat label under the number of components' })}
              </dd>
            </div>
            <div>
              <dt className={styles.statValue}>v{productVersions.react}</dt>
              <dd className={styles.statLabel}>
                {translate({ id: 'landing.react.hero.statLatestRelease', message: 'Latest release', description: 'Landing hero stat label under the latest version number' })}
              </dd>
            </div>
            <div>
              <dt className={styles.statValue}>RTL</dt>
              <dd className={styles.statLabel}>
                {translate({ id: 'landing.react.hero.statRtl', message: 'Right-to-left built in', description: 'Landing hero stat label under "RTL"' })}
              </dd>
            </div>
            <div>
              <dt className={styles.statValue}>Apache-2.0</dt>
              <dd className={styles.statLabel}>
                {translate({ id: 'landing.react.hero.statLicense', message: 'License', description: 'Landing hero stat label under "Apache-2.0"' })}
              </dd>
            </div>
          </dl>
        </div>

        {/* 3D stage (right column) ---------------------------------- */}
        <div className={styles.stage}>
          <span className={`${styles.stageRing} ${styles.stageRing1}`} aria-hidden="true" />
          <span className={`${styles.stageRing} ${styles.stageRing2}`} aria-hidden="true" />
          <span className={`${styles.stageRing} ${styles.stageRing3}`} aria-hidden="true" />

          <div className={styles.stageLogoSlot}>
            <TakeoffLogo3D color="#ff1736" />
          </div>

          <span className={`${styles.stageCorner} ${styles.cornerTl}`} aria-hidden="true" />
          <span className={`${styles.stageCorner} ${styles.cornerTr}`} aria-hidden="true" />
          <span className={`${styles.stageCorner} ${styles.cornerBl}`} aria-hidden="true" />
          <span className={`${styles.stageCorner} ${styles.cornerBr}`} aria-hidden="true" />

          <div className={styles.stageReadout} aria-hidden="true">
            <span>
              <span className={styles.readoutDot} />
              Renderer · WebGL
            </span>
            <span>Takeoff / 35.04°N</span>
          </div>
        </div>
      </div>
    </section>
  );
}
