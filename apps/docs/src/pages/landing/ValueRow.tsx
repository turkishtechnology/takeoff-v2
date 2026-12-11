import type { JSX, ReactNode } from 'react';
import { ArrowCodeIconOutlinedRounded } from '@takeoff-icons/react/arrow-code';
import { ArrowRightIconOutlinedRounded } from '@takeoff-icons/react/arrow-right';
import { BrushIconOutlinedRounded } from '@takeoff-icons/react/brush';
import { GroupIconOutlinedRounded } from '@takeoff-icons/react/group';
import { SparklesIconOutlinedRounded } from '@takeoff-icons/react/sparkles';
import styles from './ValueRow.module.css';

interface ValueCard {
  index: string;
  label: string;
  title: string;
  body: string;
  icon: ReactNode;
}

const CARDS: ValueCard[] = [
  {
    index: '01',
    label: 'Token contract',
    title: 'Design tokens stay in charge',
    body: 'Color, spacing, radius, and elevation all resolve from @takeoff-design/tokens. Rebrand and theme at the token layer instead of patching components one by one.',
    icon: <BrushIconOutlinedRounded />,
  },
  {
    index: '02',
    label: 'API shape',
    title: 'Structure where structure is real',
    body: 'Roots own state, named parts own content and layout. That keeps the surface close to the rendered anatomy and avoids convenience props that drift over time.',
    icon: <ArrowCodeIconOutlinedRounded />,
  },
  {
    index: '03',
    label: 'Accessibility',
    title: 'A11Y is preserved in the wrapper',
    body: 'ARIA wiring, keyboard behavior, focus management, and reduced-motion expectations come from Spar primitives and remain intact in the React layer.',
    icon: <GroupIconOutlinedRounded />,
  },
  {
    index: '04',
    label: 'Right-to-left',
    title: 'RTL without extra props',
    body: 'Give the provider a dir and layout, directional icons, and keyboard navigation mirror across every component, portalled overlays included. Every live example has an RTL switch.',
    icon: <ArrowCodeIconOutlinedRounded />,
  },
  {
    index: '05',
    label: 'AI assistants',
    title: 'Generated guidance for your tools',
    body: 'Copilot, Cursor, Claude, and other assistants get a generated component map and house rules, so they stop inventing props and follow the same contracts these docs describe.',
    icon: <SparklesIconOutlinedRounded />,
  },
  {
    index: '06',
    label: 'Theming',
    title: 'Customization stays additive',
    body: 'Components read CSS custom properties and expose classNames and slotProps where customization is expected. You extend the surface without replacing the owner nodes it depends on.',
    icon: <SparklesIconOutlinedRounded />,
  },
];

export default function ValueRow(): JSX.Element {
  return (
    <section className={styles.section} aria-labelledby="runway-values-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <div className={styles.headLeft}>
            <span className={styles.eyebrow}>Why teams choose it</span>
            <h2 id="runway-values-title" className={styles.title}>
              A small surface with a <em>strong contract.</em>
            </h2>
          </div>
          <p className={styles.headBody}>
            The promise is not “everything for everyone.” It is a narrower, more durable guarantee: React 19 only, compound composition, token-driven styling, built-in RTL, and
            customization that stays additive over time.
          </p>
        </div>

        <div className={styles.grid}>
          {CARDS.map(card => (
            <article key={card.index} className={styles.card}>
              <div className={styles.indexRow}>
                {card.index} <span className={styles.slash}>/</span> {card.label}
              </div>
              <span className={styles.iconChip} aria-hidden="true">
                {card.icon}
              </span>
              <h3 className={styles.cardTitle}>{card.title}</h3>
              <p className={styles.cardBody}>{card.body}</p>
              <span className={styles.arrow} aria-hidden="true">
                <ArrowRightIconOutlinedRounded />
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
