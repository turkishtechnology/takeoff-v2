import type { JSX } from 'react';
import { translate } from '@docusaurus/Translate';

import { Badge, Button } from '@takeoff-ui/react-spar';
import MarkdownActions from '../MarkdownActions';
import { OpenIconOutlinedRounded } from '@takeoff-icons/react/open';
import styles from './styles.module.css';

/**
 * Marketing header for the gallery page, mirroring the Showroom design: an
 * uppercase eyebrow, the display-size title, two actions, and a row of trait
 * pills. The pills are `Badge`s and the actions are `Button`s so the page keeps
 * dogfooding the library it documents.
 *
 * The primary action is the site-wide `MarkdownActions` group, not a bespoke
 * copy button — the gallery gets the same Copy / View / Open-in-assistant menu
 * every other docs page has, off the same mirror. That mirror is not thin
 * despite the page rendering from React: `gen:icons` writes the full icon
 * inventory and `gen:llms` folds it into `/icons/gallery.md`.
 */

const ICON_SIZE = 16;

const REPO_URL = 'https://github.com/turkishtechnology/takeoff-v2';

/* Claims the packages actually back: `@takeoff-icons/svg` + `/font` (there is no
   PNG distribution), Figma as the source of truth via `figma:export`, and the
   `@takeoff-icons/react` bindings. `/vue` and `/wc` ship too, but this site does
   not document them, so they are not advertised here. */
const getTraits = (): { id: string; label: string }[] => [
  { id: 'vector', label: translate({ id: 'icons.gallery.trait.vector', message: 'Vector Based', description: 'Trait pill in the icon gallery header' }) },
  { id: 'pixel', label: translate({ id: 'icons.gallery.trait.pixelPerfect', message: 'Pixel Perfect', description: 'Trait pill in the icon gallery header' }) },
  { id: 'formats', label: translate({ id: 'icons.gallery.trait.svgAndFont', message: 'SVG & Icon Font', description: 'Trait pill in the icon gallery header' }) },
  { id: 'figma', label: translate({ id: 'icons.gallery.trait.figma', message: 'Figma Ready', description: 'Trait pill in the icon gallery header' }) },
  { id: 'react', label: translate({ id: 'icons.gallery.trait.react', message: 'React Support', description: 'Trait pill in the icon gallery header' }) },
];

interface GalleryHeroProps {
  /** Total icons in the set, used for the eyebrow's headline number. */
  totalCount: number;
  /** Total style x type renditions across the set, the second headline number. */
  variantCount: number;
}

export default function GalleryHero({ totalCount, variantCount }: GalleryHeroProps): JSX.Element {
  return (
    <header className={styles.hero}>
      <div className={styles.heroText}>
        <p className={styles.heroEyebrow}>
          {translate(
            {
              id: 'icons.gallery.hero.eyebrow',
              message: 'Over {totalCount} high-quality icons in {variantCount} variants, meticulously crafted for developers and designers.',
              description: 'Icon gallery header line; {totalCount} and {variantCount} are formatted numbers',
            },
            { totalCount: totalCount.toLocaleString('en-US'), variantCount: variantCount.toLocaleString('en-US') },
          )}
        </p>

        <h1 className={styles.heroTitle}>{translate({ id: 'icons.gallery.hero.title', message: 'Icon Gallery', description: 'Heading of the icon gallery page' })}</h1>
      </div>

      <div className={styles.heroActions}>
        <MarkdownActions size="base" />

        <Button
          as="a"
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          variant="black"
          appearance="filled"
          endContent={<OpenIconOutlinedRounded width={ICON_SIZE} height={ICON_SIZE} />}
        >
          Github
        </Button>
      </div>

      <div className={styles.heroTraits}>
        {getTraits().map(trait => (
          <Badge key={trait.id} variant="neutral" appearance="filledLight" size="small" rounded>
            {trait.label}
          </Badge>
        ))}
      </div>
    </header>
  );
}
