import React, { useMemo } from 'react';
import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import { usePluralForm } from '@docusaurus/theme-common';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Heading from '@theme/Heading';
import changelog from '@site/src/data/icons-changelog.json';
import { iconEntries, type IconVariantSvg } from '@site/src/data/icons.generated';
import styles from './styles.module.css';

interface IconRelease {
  version: string;
  date: string | null;
  total: number;
  initial?: boolean;
  added: string[];
  removed: string[];
  newVariants: Array<{ name: string; variants: string[] }>;
  redrawn: string[];
}

const releases = changelog.releases as IconRelease[];

function galleryLink(name: string): string {
  return `/icons/gallery?q=${encodeURIComponent(name)}`;
}

function formatDate(date: string | null, lang: string): string | null {
  if (!date) return null;
  return new Date(`${date}T00:00:00Z`).toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC', numberingSystem: 'latn' });
}

/** Date language of the locale being read (`en-GB` for English). */
function useDateLang(): string {
  const { i18n } = useDocusaurusContext();
  return i18n.currentLocale === 'en' ? 'en-GB' : (i18n.localeConfigs[i18n.currentLocale]?.htmlLang ?? i18n.currentLocale);
}

function IconTile({ name, svg }: { name: string; svg: IconVariantSvg | null | undefined }) {
  return (
    <Link
      className={styles.tile}
      data-plain-link
      to={galleryLink(name)}
      title={translate(
        { id: 'icons.changelog.openInGallery', message: 'Open {name} in the gallery', description: 'Tooltip of an icon tile in the icons changelog; {name} is the icon name' },
        { name },
      )}
    >
      {svg ? (
        <svg className={styles.glyph} viewBox={svg.viewBox} width={24} height={24} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg.svg }} />
      ) : (
        <span className={styles.glyph} aria-hidden="true" />
      )}
      <span className={styles.tileName}>{name}</span>
    </Link>
  );
}

function NameList({ names }: { names: string[] }) {
  return (
    <ul className={styles.names}>
      {names.map(name => (
        <li key={name}>
          <Link to={galleryLink(name)}>
            <code>{name}</code>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Release({ release, svgs }: { release: IconRelease; svgs: Map<string, IconVariantSvg | null> }) {
  const date = formatDate(release.date, useDateLang());
  const { selectMessage } = usePluralForm();
  const PLURAL_HINT = 'Plural forms separated by "|" (see https://www.unicode.org/cldr/cldr-aux/charts/34/supplemental/language_plural_rules.html)';
  const iconCount = selectMessage(
    release.total,
    translate(
      { id: 'icons.changelog.iconCount', message: '{count} icon|{count} icons', description: `Number of icons in an icons release. ${PLURAL_HINT}` },
      { count: release.total },
    ),
  );
  const stats = release.initial
    ? [iconCount]
    : [
        selectMessage(
          release.added.length,
          translate(
            { id: 'icons.changelog.stats.new', message: '{count} new', description: `Icons release stat: number of new icons. ${PLURAL_HINT}` },
            { count: release.added.length },
          ),
        ),
        release.newVariants.length
          ? selectMessage(
              release.newVariants.length,
              translate(
                {
                  id: 'icons.changelog.stats.newVariants',
                  message: '{count} with new variants',
                  description: `Icons release stat: number of existing icons that got new variants. ${PLURAL_HINT}`,
                },
                { count: release.newVariants.length },
              ),
            )
          : null,
        release.redrawn.length
          ? selectMessage(
              release.redrawn.length,
              translate(
                { id: 'icons.changelog.stats.redrawn', message: '{count} redrawn', description: `Icons release stat: number of redrawn icons. ${PLURAL_HINT}` },
                { count: release.redrawn.length },
              ),
            )
          : null,
        release.removed.length
          ? selectMessage(
              release.removed.length,
              translate(
                { id: 'icons.changelog.stats.removed', message: '{count} removed', description: `Icons release stat: number of removed icons. ${PLURAL_HINT}` },
                { count: release.removed.length },
              ),
            )
          : null,
        selectMessage(
          release.total,
          translate(
            { id: 'icons.changelog.stats.total', message: '{count} in total', description: `Icons release stat: number of icons in the set. ${PLURAL_HINT}` },
            { count: release.total },
          ),
        ),
      ].filter(Boolean);

  return (
    <section className={styles.release}>
      <header className={styles.releaseHeader}>
        <Heading as="h2" id={`v${release.version.replaceAll('.', '-')}`} className={styles.version}>
          {release.version}
        </Heading>
        {date ? <span className={styles.date}>{date}</span> : null}
      </header>
      <p className={styles.stats}>{stats.join(' · ')}</p>

      {release.initial ? (
        <p>
          <Translate
            id="icons.changelog.firstRelease"
            description="Text of the first icons release; {icons} is the number of icons (e.g. 1,000 icons), {galleryLink} a link labelled with icons.changelog.firstRelease.gallery"
            values={{
              icons: iconCount,
              galleryLink: (
                <Link to="/icons/gallery">
                  <Translate id="icons.changelog.firstRelease.gallery" description="Link text to the icon gallery in the first icons release text">
                    gallery
                  </Translate>
                </Link>
              ),
            }}
          >
            {'The first release, with {icons}. Browse them in the {galleryLink}.'}
          </Translate>
        </p>
      ) : null}

      {release.added.length ? (
        <div className={styles.grid}>
          {release.added.map(name => (
            <IconTile key={name} name={name} svg={svgs.get(name)} />
          ))}
        </div>
      ) : null}

      {release.newVariants.length ? (
        <details className={styles.disclosure}>
          <summary>
            {translate(
              {
                id: 'icons.changelog.newVariantsSummary',
                message: 'New variants on existing icons ({count})',
                description: 'Disclosure summary in the icons changelog; {count} is a number',
              },
              { count: release.newVariants.length },
            )}
          </summary>
          <ul className={styles.variants}>
            {release.newVariants.map(({ name, variants }) => (
              <li key={name}>
                <Link to={galleryLink(name)}>
                  <code>{name}</code>
                </Link>{' '}
                {variants.join(', ')}
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      {release.redrawn.length ? (
        <details className={styles.disclosure}>
          <summary>
            {translate(
              { id: 'icons.changelog.redrawnSummary', message: 'Redrawn icons ({count})', description: 'Disclosure summary in the icons changelog; {count} is a number' },
              { count: release.redrawn.length },
            )}
          </summary>
          <NameList names={release.redrawn} />
        </details>
      ) : null}

      {release.removed.length ? (
        <details className={styles.disclosure} open>
          <summary>
            {translate(
              { id: 'icons.changelog.removedSummary', message: 'Removed icons ({count})', description: 'Disclosure summary in the icons changelog; {count} is a number' },
              { count: release.removed.length },
            )}
          </summary>
          <NameList names={release.removed} />
        </details>
      ) : null}
    </section>
  );
}

/**
 * Release history of Takeoff Icons, newest first: the icons each version added,
 * plus the existing icons it redrew or gave new variants. Data comes from
 * `src/data/icons-changelog.json` (see scripts/generate-icons-changelog.mjs).
 */
export default function IconChangelog() {
  const svgs = useMemo(() => new Map(iconEntries.map(entry => [entry.name, entry.defaultSvg])), []);

  return (
    <div className={styles.changelog}>
      {releases.map(release => (
        <Release key={release.version} release={release} svgs={svgs} />
      ))}
    </div>
  );
}
