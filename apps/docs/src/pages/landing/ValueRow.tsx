import type { JSX, ReactNode } from 'react';
import { translate } from '@docusaurus/Translate';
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

// Built on each render, so the card text is in the language being read.
const getCards = (): ValueCard[] => [
  {
    index: '01',
    label: translate({ id: 'landing.value.tokens.label', message: 'Token contract', description: 'Small label of a value card on the landing page' }),
    title: translate({ id: 'landing.value.tokens.title', message: 'Design tokens stay in charge', description: 'Title of a value card on the landing page' }),
    body: translate({
      id: 'landing.value.tokens.body',
      message: 'Color, spacing, radius, and elevation all resolve from @takeoff-design/tokens. Rebrand and theme at the token layer instead of patching components one by one.',
      description: 'Body of a value card on the landing page; keep package, prop and product names as they are',
    }),
    icon: <BrushIconOutlinedRounded />,
  },
  {
    index: '02',
    label: translate({ id: 'landing.value.api.label', message: 'API shape', description: 'Small label of a value card on the landing page' }),
    title: translate({ id: 'landing.value.api.title', message: 'Structure where structure is real', description: 'Title of a value card on the landing page' }),
    body: translate({
      id: 'landing.value.api.body',
      message: 'Roots own state, named parts own content and layout. That keeps the surface close to the rendered anatomy and avoids convenience props that drift over time.',
      description: 'Body of a value card on the landing page; keep package, prop and product names as they are',
    }),
    icon: <ArrowCodeIconOutlinedRounded />,
  },
  {
    index: '03',
    label: translate({ id: 'landing.value.a11y.label', message: 'Accessibility', description: 'Small label of a value card on the landing page' }),
    title: translate({ id: 'landing.value.a11y.title', message: 'A11Y is preserved in the wrapper', description: 'Title of a value card on the landing page' }),
    body: translate({
      id: 'landing.value.a11y.body',
      message: 'ARIA wiring, keyboard behavior, focus management, and reduced-motion expectations come from Spar primitives and remain intact in the React layer.',
      description: 'Body of a value card on the landing page; keep package, prop and product names as they are',
    }),
    icon: <GroupIconOutlinedRounded />,
  },
  {
    index: '04',
    label: translate({ id: 'landing.value.rtl.label', message: 'Right-to-left', description: 'Small label of a value card on the landing page' }),
    title: translate({ id: 'landing.value.rtl.title', message: 'RTL without extra props', description: 'Title of a value card on the landing page' }),
    body: translate({
      id: 'landing.value.rtl.body',
      message:
        'Give the provider a dir and layout, directional icons, and keyboard navigation mirror across every component, portalled overlays included. Every live example has an RTL switch.',
      description: 'Body of a value card on the landing page; keep package, prop and product names as they are',
    }),
    icon: <ArrowCodeIconOutlinedRounded />,
  },
  {
    index: '05',
    label: translate({ id: 'landing.value.ai.label', message: 'AI assistants', description: 'Small label of a value card on the landing page' }),
    title: translate({ id: 'landing.value.ai.title', message: 'Generated guidance for your tools', description: 'Title of a value card on the landing page' }),
    body: translate({
      id: 'landing.value.ai.body',
      message:
        'Copilot, Cursor, Claude, and other assistants get a generated component map and house rules, so they stop inventing props and follow the same contracts these docs describe.',
      description: 'Body of a value card on the landing page; keep package, prop and product names as they are',
    }),
    icon: <SparklesIconOutlinedRounded />,
  },
  {
    index: '06',
    label: translate({ id: 'landing.value.theming.label', message: 'Theming', description: 'Small label of a value card on the landing page' }),
    title: translate({ id: 'landing.value.theming.title', message: 'Customization stays additive', description: 'Title of a value card on the landing page' }),
    body: translate({
      id: 'landing.value.theming.body',
      message:
        'Components read CSS custom properties and expose classNames and slotProps where customization is expected. You extend the surface without replacing the owner nodes it depends on.',
      description: 'Body of a value card on the landing page; keep package, prop and product names as they are',
    }),
    icon: <SparklesIconOutlinedRounded />,
  },
];

export default function ValueRow(): JSX.Element {
  return (
    <section className={styles.section} aria-labelledby="runway-values-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <div className={styles.headLeft}>
            <span className={styles.eyebrow}>
              {translate({ id: 'landing.value.eyebrow', message: 'Why teams choose it', description: 'Eyebrow of the value section on the landing page' })}
            </span>
            <h2 id="runway-values-title" className={styles.title}>
              {translate({
                id: 'landing.value.title.start',
                message: 'A small surface with a',
                description: 'Value section title, part 1 of 2. Whole sentence: "A small surface with a | strong contract." Part 2 is emphasized and follows after a space.',
              })}{' '}
              <em>
                {translate({
                  id: 'landing.value.title.emphasis',
                  message: 'strong contract.',
                  description: 'Value section title, part 2 of 2 (emphasized). Whole sentence: "A small surface with a | strong contract."',
                })}
              </em>
            </h2>
          </div>
          <p className={styles.headBody}>
            {translate({
              id: 'landing.value.body',
              message:
                'The promise is not “everything for everyone.” It is a narrower, more durable guarantee: React 19 only, compound composition, token-driven styling, built-in RTL, and customization that stays additive over time.',
              description: 'Intro paragraph of the value section on the landing page',
            })}
          </p>
        </div>

        <div className={styles.grid}>
          {getCards().map(card => (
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
