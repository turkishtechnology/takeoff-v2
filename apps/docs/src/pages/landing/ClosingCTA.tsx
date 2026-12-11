import type { JSX } from 'react';
import Link from '@docusaurus/Link';
import { translate } from '@docusaurus/Translate';
import { ArrowRightIconOutlinedRounded } from '@takeoff-icons/react/arrow-right';
import { DocumentSearchIconOutlinedRounded } from '@takeoff-icons/react/document-search';
import styles from './ClosingCTA.module.css';

export default function ClosingCTA(): JSX.Element {
  return (
    <section className={styles.band} aria-labelledby="runway-closing-title">
      <div className={styles.panel}>
        <div className={styles.inner}>
          <p className={styles.eyebrow}>
            {translate({
              id: 'landing.cta.eyebrow',
              message: 'Apache-2.0 licensed · React 19 · public docs',
              description: 'Eyebrow above the closing call to action of the landing page; keep "Apache-2.0" and "React 19"',
            })}
          </p>
          <h2 id="runway-closing-title" className={styles.headline}>
            {translate({
              id: 'landing.cta.headline.start',
              message: 'A stable surface to',
              description: 'Closing landing headline, part 1 of 2. Whole sentence: "A stable surface to | build on." Part 2 is emphasized and follows after a space.',
            })}{' '}
            <em>
              {translate({
                id: 'landing.cta.headline.emphasis',
                message: 'build on.',
                description: 'Closing landing headline, part 2 of 2 (emphasized). Whole sentence: "A stable surface to | build on."',
              })}
            </em>
          </h2>
          <p className={styles.subhead}>
            {translate({
              id: 'landing.cta.subhead',
              message:
                'Installation guides, component references, RTL guidance, migration paths, and changelog all point at the same contract. That alignment is what makes the library usable in real product work.',
              description: 'Paragraph of the closing call to action on the landing page',
            })}
          </p>
          <div className={styles.ctaRow}>
            <Link to="/docs/installation" className={styles.ctaPrimary}>
              {translate({ id: 'landing.cta.getStarted', message: 'Get started', description: 'Closing landing button to the installation guide' })}
              <ArrowRightIconOutlinedRounded className={styles.icon} aria-hidden="true" />
            </Link>
            <Link to="/docs/" className={styles.ctaGhost}>
              <DocumentSearchIconOutlinedRounded className={styles.icon} aria-hidden="true" />
              {translate({ id: 'landing.cta.browseComponents', message: 'Browse components', description: 'Closing landing button to the component docs' })}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
