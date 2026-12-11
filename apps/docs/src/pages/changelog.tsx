import type { JSX } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { translate } from '@docusaurus/Translate';
import { usePluralForm } from '@docusaurus/theme-common';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { usePluginData } from '@docusaurus/useGlobalData';
import { useRunwaySurface } from '@site/src/hooks/useRunwaySurface';
import { CHANGELOG_ENTRIES, type ChangelogEntry, type ChangelogItem, type ChangelogMedia, type ChangelogSection } from '@site/src/data/changelog';
import type { PackageChangelogsData } from '@site/src/data/package-changelogs-types';
import { parseChangelogBody, parseItemMeta, tokenizeInline, type ChangelogBodyItem } from '@site/src/utils/changelog-body';
import { ChevronBottomIconOutlinedRounded } from '@takeoff-icons/react/chevron-bottom';
import styles from './changelog.module.css';

/** Date formatter in the language being read (`en-US` for English), with Latin digits everywhere. */
function useDateFormatter(): Intl.DateTimeFormat {
  const { i18n } = useDocusaurusContext();
  const lang = i18n.currentLocale === 'en' ? 'en-US' : (i18n.localeConfigs[i18n.currentLocale]?.htmlLang ?? i18n.currentLocale);
  return new Intl.DateTimeFormat(lang, { month: 'short', day: 'numeric', year: 'numeric', numberingSystem: 'latn' });
}

function formatDate(formatter: Intl.DateTimeFormat, iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return formatter.format(new Date(Date.UTC(y, m - 1, d)));
}

function Chevron(): JSX.Element {
  return <ChevronBottomIconOutlinedRounded className={styles.collapsibleChevron} aria-hidden="true" />;
}

// Render plain text with inline Markdown: backtick spans (`code`) as <code>,
// [text](url) links and **bold**. Keeps the curated data shape simple — authors
// don't need to escape angle brackets, they just wrap identifiers/JSX in
// backticks — and lets Changesets bodies render as written.
function renderInlineCode(text: string): Array<JSX.Element | string> {
  return tokenizeInline(text).map((token, i) => {
    switch (token.type) {
      case 'code':
        return (
          <code key={i} className={styles.inlineCode}>
            {token.text}
          </code>
        );
      case 'bold':
        return <strong key={i}>{token.text}</strong>;
      case 'link':
        return (
          <Link key={i} to={token.href} className={styles.inlineLink}>
            {token.text}
          </Link>
        );
      default:
        return token.text;
    }
  });
}

function normalizeItem(item: string | ChangelogItem): ChangelogItem {
  return typeof item === 'string' ? { text: item } : item;
}

function ItemCodeBlock({ code }: { code: NonNullable<ChangelogItem['code']> }): JSX.Element {
  return (
    <div className={styles.itemCode}>
      {code.before !== undefined ? (
        <div className={styles.itemCodeBlock} data-variant="before">
          <span className={styles.itemCodeLabel}>
            {translate({ id: 'changelog.code.before', message: 'Before', description: 'Label of the code sample before a change in a changelog entry' })}
          </span>
          <pre className={styles.itemCodePre}>
            <code>{code.before}</code>
          </pre>
        </div>
      ) : null}
      {code.after !== undefined ? (
        <div className={styles.itemCodeBlock} data-variant="after">
          <span className={styles.itemCodeLabel}>
            {translate({ id: 'changelog.code.after', message: 'After', description: 'Label of the code sample after a change in a changelog entry' })}
          </span>
          <pre className={styles.itemCodePre}>
            <code>{code.after}</code>
          </pre>
        </div>
      ) : null}
    </div>
  );
}

function SectionItems({ items }: { items: Array<string | ChangelogItem> }): JSX.Element {
  return (
    <ul className={styles.sectionList}>
      {items.map((raw, i) => {
        const item = normalizeItem(raw);
        return (
          <li key={i} className={styles.sectionItem}>
            <span className={styles.sectionItemText}>{renderInlineCode(item.text)}</span>
            {item.code ? <ItemCodeBlock code={item.code} /> : null}
          </li>
        );
      })}
    </ul>
  );
}

function RegularSection({ section }: { section: ChangelogSection }): JSX.Element {
  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>{section.title}</h3>
      <SectionItems items={section.items} />
    </div>
  );
}

// TODO: Replace this native <details> disclosure with <Accordion> from
// @takeoff-ui/react-spar once the component is ported into the docs app.
// The data shape (ChangelogSection.collapsible) stays the same.
function CollapsibleSection({ section }: { section: ChangelogSection }): JSX.Element {
  return (
    <details className={styles.collapsible}>
      <summary className={styles.collapsibleSummary}>
        <span>{section.title}</span>
        <Chevron />
      </summary>
      <div className={styles.collapsibleContent}>
        <SectionItems items={section.items} />
      </div>
    </details>
  );
}

function EntryMedia({ media }: { media: ChangelogMedia }): JSX.Element {
  return (
    <figure className={styles.media}>
      <img src={media.src} alt={media.alt} loading="lazy" />
    </figure>
  );
}

/** Group headings Changesets writes; anything else (e.g. a hand-written `### Select`) is shown as is. */
function useGroupHeading(): (text: string) => string {
  return (text: string): string => {
    switch (text) {
      case 'Major Changes':
        return translate({ id: 'changelog.group.major', message: 'Major changes', description: 'Heading of the breaking changes of a package release in the changelog' });
      case 'Minor Changes':
        return translate({ id: 'changelog.group.minor', message: 'Minor changes', description: 'Heading of the new features of a package release in the changelog' });
      case 'Patch Changes':
        return translate({ id: 'changelog.group.patch', message: 'Patch changes', description: 'Heading of the fixes of a package release in the changelog' });
      default:
        return text;
    }
  };
}

function BodyItem({ item }: { item: ChangelogBodyItem }): JSX.Element {
  const meta = parseItemMeta(item.text);
  return (
    <li className={styles.packageBodyItem}>
      {renderInlineCode(meta.text)}
      {meta.pr || meta.author ? (
        <span className={styles.packageBodyMeta}>
          {meta.pr ? (
            <Link to={meta.pr.url} className={styles.inlineLink}>
              #{meta.pr.number}
            </Link>
          ) : null}
          {meta.author ? (
            <Link to={meta.author.url} className={styles.inlineLink}>
              @{meta.author.name}
            </Link>
          ) : null}
        </span>
      ) : null}
      {item.code.map((code, i) => (
        <pre key={i} className={styles.itemCodePre}>
          <code>{code}</code>
        </pre>
      ))}
      {item.sub.length > 0 ? (
        <ul className={styles.packageBodyList}>
          {item.sub.map((sub, i) => (
            <li key={i} className={styles.packageBodyItem}>
              {renderInlineCode(sub)}
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

// Renders a Changesets version body (see utils/changelog-body.ts for the
// supported subset). Everything but code and names comes from the English
// changelog; only the group headings are translated.
function PackageBody({ body }: { body: string }): JSX.Element {
  const groupHeading = useGroupHeading();
  return (
    <div className={styles.packageBody}>
      {parseChangelogBody(body).map((block, i) => {
        switch (block.type) {
          case 'heading':
            return (
              <h5 key={i} className={styles.packageBodyHeading}>
                {renderInlineCode(groupHeading(block.text))}
              </h5>
            );
          case 'code':
            return (
              <pre key={i} className={styles.itemCodePre}>
                <code>{block.code}</code>
              </pre>
            );
          case 'list':
            return (
              <ul key={i} className={styles.packageBodyList}>
                {block.items.map((item, j) => (
                  <BodyItem key={j} item={item} />
                ))}
              </ul>
            );
          default:
            return (
              <p key={i} className={styles.packageBodyParagraph}>
                {renderInlineCode(block.text)}
              </p>
            );
        }
      })}
    </div>
  );
}

function ReleaseLink({ url }: { url: string }): JSX.Element {
  return (
    <Link to={url} className={styles.linkItem}>
      {translate({ id: 'changelog.githubRelease', message: 'GitHub Release', description: 'Link to the GitHub Release of a package version in the changelog' })} ↗
    </Link>
  );
}

function PackageChanges({ entry }: { entry: ChangelogEntry }): JSX.Element | null {
  const data = usePluginData('package-changelogs', undefined, { failfast: false }) as PackageChangelogsData | undefined;
  const { selectMessage } = usePluralForm();
  if (!entry.packageVersions || !data) return null;

  const resolved = Object.entries(entry.packageVersions)
    .map(([key, version]) => {
      if (!version) return null;
      const pkg = data.packages.find(p => p.key === key);
      if (!pkg) return null;
      const match = pkg.versions.find(v => v.version === version);
      if (!match) return null;
      return { key, name: pkg.name, version, body: match.body, releaseUrl: match.releaseUrl };
    })
    .filter((x): x is { key: string; name: string; version: string; body: string; releaseUrl: string } => x !== null);

  if (resolved.length === 0) return null;

  return (
    <details className={styles.packageDisclosure}>
      <summary className={styles.packageSummary}>
        <span>
          {translate({ id: 'changelog.packageDetails', message: 'Package details', description: 'Summary of the disclosure that lists the package releases of a changelog entry' })}
        </span>
        <span className={styles.packageCount}>
          {selectMessage(
            resolved.length,
            translate(
              {
                id: 'changelog.packageCount',
                message: '{count} package|{count} packages',
                description:
                  'Number of packages in a changelog entry. Plural forms separated by "|" (see https://www.unicode.org/cldr/cldr-aux/charts/34/supplemental/language_plural_rules.html)',
              },
              { count: resolved.length },
            ),
          )}
        </span>
        <Chevron />
      </summary>
      <div className={styles.packageContent}>
        {resolved.map(pkg => (
          <section key={pkg.key} className={styles.packageBlock}>
            <header className={styles.packageHeader}>
              <code className={styles.packageName}>{pkg.name}</code>
              <span className={styles.packageVersion}>{pkg.version}</span>
            </header>
            <PackageBody body={pkg.body} />
            <div className={styles.links}>
              <ReleaseLink url={pkg.releaseUrl} />
            </div>
          </section>
        ))}
      </div>
    </details>
  );
}

function Entry({ entry }: { entry: ChangelogEntry }): JSX.Element {
  const dateFormatter = useDateFormatter();
  const regularSections = entry.sections.filter(s => !s.collapsible);
  const collapsibleSections = entry.sections.filter(s => s.collapsible);
  return (
    <article className={styles.entry}>
      <aside
        className={styles.meta}
        aria-label={translate({ id: 'changelog.releaseMeta', message: 'Release meta', description: 'Accessible name of the version and date column of a changelog entry' })}
      >
        {entry.version ? <span className={styles.version}>{entry.version}</span> : null}
        <time className={styles.date} dateTime={entry.date}>
          {formatDate(dateFormatter, entry.date)}
        </time>
      </aside>
      <div className={styles.body}>
        <h2 className={styles.entryTitle}>{entry.title}</h2>
        <p className={styles.entrySummary}>{entry.summary}</p>
        {entry.media ? <EntryMedia media={entry.media} /> : null}
        {regularSections.length > 0 ? (
          <div className={styles.sections}>
            {regularSections.map(section => (
              <RegularSection key={section.title} section={section} />
            ))}
          </div>
        ) : null}
        {collapsibleSections.length > 0 ? (
          <div className={styles.collapsibleGroup}>
            {collapsibleSections.map(section => (
              <CollapsibleSection key={section.title} section={section} />
            ))}
          </div>
        ) : null}
        <PackageChanges entry={entry} />
        {entry.links && entry.links.length > 0 ? (
          <div className={styles.links}>
            {entry.links.map(link => (
              <Link key={link.href} to={link.href} className={styles.linkItem}>
                {link.label} ↗
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}

type AutoRelease = {
  id: string;
  key: string;
  name: string;
  version: string;
  date?: string;
  body: string;
  releaseUrl: string;
};

type TimelineItem = { kind: 'curated'; entry: ChangelogEntry } | { kind: 'auto'; release: AutoRelease };

/** `<package key>@<version>` pairs a curated entry already covers, from `packageVersions` or its `version` label. */
function coveredReleases(entry: ChangelogEntry): string[] {
  const covered = Object.entries(entry.packageVersions ?? {}).flatMap(([key, version]) => (version ? [`${key}@${version}`] : []));
  if (entry.version) {
    const labelled = /^(?:(tokens|tailwind)\s+)?(\S+)$/u.exec(entry.version);
    if (labelled) covered.push(`${labelled[1] ?? 'react-spar'}@${labelled[2]}`);
  }
  return covered;
}

/**
 * Every package release found in the CHANGELOG.md files, newest first, with the
 * hand-written entries (CHANGELOG_ENTRIES) merged in as optional highlights: a
 * release a highlight already covers is shown only through the highlight.
 */
function useTimeline(): TimelineItem[] {
  const data = usePluginData('package-changelogs', undefined, { failfast: false }) as PackageChangelogsData | undefined;
  const covered = new Set(CHANGELOG_ENTRIES.flatMap(coveredReleases));
  const auto: AutoRelease[] = (data?.packages ?? []).flatMap(pkg =>
    pkg.versions
      .filter(v => !covered.has(`${pkg.key}@${v.version}`))
      .map(v => ({ id: `${pkg.key}@${v.version}`, key: pkg.key, name: pkg.name, version: v.version, date: v.date, body: v.body, releaseUrl: v.releaseUrl })),
  );
  const items: TimelineItem[] = [
    ...CHANGELOG_ENTRIES.map((entry): TimelineItem => ({ kind: 'curated', entry })),
    ...auto.map((release): TimelineItem => ({ kind: 'auto', release })),
  ];
  const dateOf = (item: TimelineItem): string => (item.kind === 'curated' ? item.entry.date : (item.release.date ?? ''));
  // Array.prototype.sort is stable: on the same day highlights stay above automatic entries.
  return items.sort((a, b) => dateOf(b).localeCompare(dateOf(a)));
}

function AutoEntry({ release }: { release: AutoRelease }): JSX.Element {
  const dateFormatter = useDateFormatter();
  return (
    <article className={styles.entry}>
      <aside
        className={styles.meta}
        aria-label={translate({ id: 'changelog.releaseMeta', message: 'Release meta', description: 'Accessible name of the version and date column of a changelog entry' })}
      >
        <span className={styles.version}>{release.key === 'react-spar' ? release.version : `${release.key} ${release.version}`}</span>
        {release.date ? (
          <time className={styles.date} dateTime={release.date}>
            {formatDate(dateFormatter, release.date)}
          </time>
        ) : null}
      </aside>
      <div className={styles.body}>
        <h2 className={styles.entryTitle}>
          <code className={styles.packageName}>{release.name}</code> {release.version}
        </h2>
        <PackageBody body={release.body} />
        <div className={styles.links}>
          <ReleaseLink url={release.releaseUrl} />
        </div>
      </div>
    </article>
  );
}

export default function Changelog(): JSX.Element {
  useRunwaySurface();
  const timeline = useTimeline();
  return (
    <Layout
      title={translate({ id: 'changelog.meta.title', message: 'Changelog', description: 'Page title of the Takeoff React changelog' })}
      description={translate({
        id: 'changelog.meta.description',
        message: 'Release notes for @takeoff-ui/react-spar.',
        description: 'Meta description of the Takeoff React changelog',
      })}
    >
      <main data-runway-landing="true" className={styles.page}>
        <div className={styles.container}>
          <header className={styles.header}>
            <p className={styles.eyebrow}>{translate({ id: 'changelog.eyebrow', message: 'Changelog', description: 'Eyebrow above the changelog page title' })}</p>
            <h1 className={styles.title}>{translate({ id: 'changelog.title', message: 'Release notes', description: 'Heading of the Takeoff React changelog page' })}</h1>
            <p className={styles.lead}>
              {translate({
                id: 'changelog.lead',
                message: 'A quiet log of what shipped in react-spar. Newest first. Each entry is a release beat — what landed, why it matters, and where to look.',
                description: 'Intro paragraph of the Takeoff React changelog page',
              })}
            </p>
          </header>
          <div className={styles.feed}>
            {timeline.map(item => (item.kind === 'curated' ? <Entry key={item.entry.id} entry={item.entry} /> : <AutoEntry key={item.release.id} release={item.release} />))}
          </div>
        </div>
      </main>
    </Layout>
  );
}
