import { useState, type JSX } from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import BrowserOnly from '@docusaurus/BrowserOnly';
import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Calendar,
  Dialog,
  Field,
  Input,
  Pagination,
  Progress,
  Rating,
  Select,
  Slider,
  Stepper,
  Switch,
  Table,
  Tabs,
} from '@takeoff-ui/react-spar';
import { ReactSparDemoRoot } from '@site/src/components/ReactSparDocs';
import { ArrowRightIconOutlinedRounded } from '@takeoff-icons/react/arrow-right';
import { ShoppingBagIconOutlinedRounded } from '@takeoff-icons/react/shopping-bag';
import { TakeoffRocketIconOutlinedRounded } from '@takeoff-icons/react/takeoff-rocket';
import styles from './ComponentGrid.module.css';

/*
 * ComponentGrid — a tabbed showcase of live previews, one tab per registry
 * category. Every card renders a real `@takeoff-ui/react-spar` component, and
 * each tab lists every component of the category (from the generated registry).
 * No placeholder mocks.
 */

/* ──────────────────────────────────────────────────────────────────────
 * Live demos rendering the real react-spar primitives
 * ────────────────────────────────────────────────────────────────────── */

function ButtonsCardDemo(): JSX.Element {
  return (
    <div className={`${styles.demo} ${styles.buttonsDemo}`}>
      <div className={styles.stack}>
        <Button variant="primary" appearance="filled" size="small">
          Primary
        </Button>
        <Button variant="neutral" appearance="outlined" size="small">
          Secondary
        </Button>
        <Button variant="neutral" appearance="text" size="small">
          Ghost
        </Button>
      </div>
      <div className={styles.stack}>
        <Button variant="primary" appearance="filled" size="small">
          Small
        </Button>
        <Button variant="primary" appearance="filled">
          Default
        </Button>
        <Button variant="primary" appearance="filled" size="large">
          Large
        </Button>
      </div>
      <div className={styles.stack}>
        <Button variant="primary" appearance="filled" size="small" startContent={<TakeoffRocketIconOutlinedRounded width={14} height={14} />}>
          Book flight
        </Button>
        <Button variant="neutral" appearance="outlined" size="small" startContent={<ShoppingBagIconOutlinedRounded width={14} height={14} />}>
          Baggage
        </Button>
      </div>
    </div>
  );
}

function InputCardDemo(): JSX.Element {
  return (
    <div className={styles.demo} style={{ padding: '18px 14px', alignItems: 'stretch' }}>
      <Field>
        <Field.Label>Departure airport</Field.Label>
        <Input>
          <Input.Field defaultValue="Istanbul (IST)" />
        </Input>
      </Field>
    </div>
  );
}

function BadgeCardDemo(): JSX.Element {
  return (
    <div className={styles.demo}>
      <div className={styles.badgeRow}>
        <Badge variant="info" appearance="filledLight">
          On time
        </Badge>
        <Badge variant="success" appearance="filledLight">
          Confirmed
        </Badge>
        <Badge variant="warning" appearance="filledLight">
          Delayed
        </Badge>
        <Badge variant="danger" appearance="filledLight">
          Cancelled
        </Badge>
      </div>
    </div>
  );
}

function SwitchRow({ defaultChecked, label }: { defaultChecked: boolean; label: string }): JSX.Element {
  return (
    <Field className={styles.switchRow}>
      <Field.Label>{label}</Field.Label>
      <Switch defaultChecked={defaultChecked}>
        <Switch.Indicator />
      </Switch>
    </Field>
  );
}

function SwitchCardDemo(): JSX.Element {
  return (
    <div className={styles.demo} style={{ padding: '18px 16px' }}>
      <div className={styles.toggles}>
        <SwitchRow defaultChecked label="Flexible dates" />
        <SwitchRow defaultChecked={false} label="Direct flights only" />
        <SwitchRow defaultChecked label="Include nearby" />
      </div>
    </div>
  );
}

const TABLE_DEMO_DATA = [
  { id: '1', flight: 'TK1980', from: 'IST', to: 'LHR' },
  { id: '2', flight: 'TK1', from: 'IST', to: 'JFK' },
  { id: '3', flight: 'TK162', from: 'ESB', to: 'IST' },
];

const TABLE_DEMO_COLUMNS = [
  { id: 'flight', header: 'Flight', accessor: 'flight' },
  { id: 'from', header: 'From', accessor: 'from' },
  { id: 'to', header: 'To', accessor: 'to' },
];

function TableCardDemo(): JSX.Element {
  return (
    <div className={styles.demo} style={{ padding: '14px', alignItems: 'stretch' }}>
      <Table data={TABLE_DEMO_DATA} columns={TABLE_DEMO_COLUMNS} getRowId={row => row.id} size="small" striped />
    </div>
  );
}

function SelectCardDemo(): JSX.Element {
  return (
    <div className={`${styles.demo} ${styles.stretch}`}>
      <Field>
        <Field.Label>Cabin</Field.Label>
        <Select defaultValue="business">
          <Select.Trigger placeholder="Pick a cabin" />
          <Select.Content>
            <Select.Item value="economy" label="Economy">
              Economy
            </Select.Item>
            <Select.Item value="business" label="Business">
              Business
            </Select.Item>
            <Select.Item value="first" label="First class">
              First class
            </Select.Item>
          </Select.Content>
        </Select>
      </Field>
    </div>
  );
}

function SliderCardDemo(): JSX.Element {
  return (
    <div className={`${styles.demo} ${styles.stretch}`}>
      <Field>
        <Field.Label>Cabin temperature</Field.Label>
        <Slider defaultValue={22} min={16} max={28} step={0.5} formatValue={(v: number) => `${v}°C`}>
          <Slider.Track>
            <Slider.Range />
            <Slider.Thumb />
          </Slider.Track>
          <Slider.Value />
        </Slider>
      </Field>
    </div>
  );
}

function RatingCardDemo(): JSX.Element {
  return (
    <div className={`${styles.demo} ${styles.stretch}`}>
      <Field>
        <Field.Label>Rate your flight</Field.Label>
        <Rating defaultValue={4} showValue />
      </Field>
    </div>
  );
}

function DialogCardDemo(): JSX.Element {
  return (
    <div className={styles.demo}>
      <Dialog>
        <Dialog.Trigger as={Button}>Open dialog</Dialog.Trigger>
        <Dialog.Overlay />
        <Dialog.Panel>
          <Dialog.Header>
            <Dialog.Title>Flight details</Dialog.Title>
            <Dialog.Close />
          </Dialog.Header>
          <Dialog.Body>
            <Dialog.Description>Review your selected flight information before continuing.</Dialog.Description>
          </Dialog.Body>
        </Dialog.Panel>
      </Dialog>
    </div>
  );
}

function CalendarCardDemo(): JSX.Element {
  return (
    <div className={styles.demo}>
      <Calendar />
    </div>
  );
}

function AlertCardDemo(): JSX.Element {
  return (
    <div className={`${styles.demo} ${styles.stretch}`}>
      <Alert variant="info" appearance="outlined">
        <Alert.Content>
          <Alert.Title>Gate changed</Alert.Title>
          <Alert.Description>Your flight now departs from gate A8.</Alert.Description>
        </Alert.Content>
      </Alert>
    </div>
  );
}

function ProgressCardDemo(): JSX.Element {
  return (
    <div className={`${styles.demo} ${styles.stretch} ${styles.column}`}>
      <Progress value={66} aria-label="Check-in progress" />
      <Progress appearance="circular" value={40} aria-label="Upload progress">
        <Progress.Track />
        <Progress.Value>%40</Progress.Value>
      </Progress>
    </div>
  );
}

function AvatarCardDemo(): JSX.Element {
  return (
    <div className={styles.demo}>
      <div className={styles.stack}>
        <Avatar name="Ada Lovelace" size="large" rounded>
          <Avatar.Fallback>AL</Avatar.Fallback>
          <Avatar.Badge variant="success" />
        </Avatar>
        <Avatar name="Grace Hopper" size="large" appearance="filledLight" variant="info">
          <Avatar.Fallback>GH</Avatar.Fallback>
        </Avatar>
        <Avatar size="large" variant="light" appearance="filledLight" rounded>
          <Avatar.Fallback />
        </Avatar>
      </div>
    </div>
  );
}

function TabsCardDemo(): JSX.Element {
  return (
    <div className={`${styles.demo} ${styles.stretch}`}>
      <Tabs defaultValue="overview">
        <Tabs.List aria-label="Booking details">
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          <Tabs.Trigger value="passengers">Passengers</Tabs.Trigger>
          <Tabs.Trigger value="payments">Payments</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="overview">
          <p className={styles.tabText}>Istanbul to London · TK1985 · 08:30</p>
        </Tabs.Content>
        <Tabs.Content value="passengers">
          <p className={styles.tabText}>2 passengers · seats 12A and 12B</p>
        </Tabs.Content>
        <Tabs.Content value="payments">
          <p className={styles.tabText}>Paid · receipt sent to billing contact</p>
        </Tabs.Content>
      </Tabs>
    </div>
  );
}

function AccordionCardDemo(): JSX.Element {
  return (
    <div className={`${styles.demo} ${styles.stretch}`}>
      <Accordion defaultValue="fare">
        <Accordion.Item value="fare">
          <Accordion.Header>
            <Accordion.Trigger>
              Fare conditions
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Refund windows, change fees, and cabin rules.</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="baggage">
          <Accordion.Header>
            <Accordion.Trigger>
              Baggage allowance
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Carry-on and checked baggage allowances.</Accordion.Content>
        </Accordion.Item>
      </Accordion>
    </div>
  );
}

function StepperCardDemo(): JSX.Element {
  return (
    <div className={`${styles.demo} ${styles.stretch}`}>
      <Stepper active={1}>
        <Stepper.Item>
          <Stepper.Title>Flight</Stepper.Title>
          <Stepper.Description>Choose route</Stepper.Description>
        </Stepper.Item>
        <Stepper.Item>
          <Stepper.Title>Passengers</Stepper.Title>
          <Stepper.Description>Traveler details</Stepper.Description>
        </Stepper.Item>
        <Stepper.Item>
          <Stepper.Title>Payment</Stepper.Title>
          <Stepper.Description>Card or miles</Stepper.Description>
        </Stepper.Item>
      </Stepper>
    </div>
  );
}

function PaginationCardDemo(): JSX.Element {
  return (
    <div className={`${styles.demo} ${styles.stretch} ${styles.column}`}>
      <Pagination totalItems={240} />
      <Breadcrumb>
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#">Flights</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#">Istanbul</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item>
            <Breadcrumb.Page>TK1985</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────
 * Tabs of the showcase
 * ────────────────────────────────────────────────────────────────────── */

interface ShowcaseCard {
  slug: string;
  title: string;
  span: 4 | 6 | 8;
  tall?: boolean;
  demo: () => JSX.Element;
}

interface ShowcaseTab {
  category: string;
  label: string;
  blurb: string;
  cards: ShowcaseCard[];
}

const TABS: ShowcaseTab[] = [
  {
    category: 'actions',
    label: 'Actions & forms',
    blurb: 'Buttons, inputs, selection, and pickers with shared Field wiring for labels, hints, and validation.',
    cards: [
      { slug: 'button', title: 'Button', span: 8, demo: ButtonsCardDemo },
      { slug: 'input', title: 'Input', span: 4, demo: InputCardDemo },
      { slug: 'select', title: 'Select', span: 6, demo: SelectCardDemo },
      { slug: 'switch', title: 'Switch', span: 6, demo: SwitchCardDemo },
      { slug: 'slider', title: 'Slider', span: 6, demo: SliderCardDemo },
      { slug: 'rating', title: 'Rating', span: 6, demo: RatingCardDemo },
    ],
  },
  {
    category: 'content',
    label: 'Content & overlays',
    blurb: 'Data display, dialogs, drawers, popovers, and layout building blocks.',
    cards: [
      { slug: 'table', title: 'Table', span: 8, demo: TableCardDemo },
      { slug: 'calendar', title: 'Calendar', span: 4, tall: true, demo: CalendarCardDemo },
      { slug: 'dialog', title: 'Dialog', span: 8, demo: DialogCardDemo },
    ],
  },
  {
    category: 'feedback',
    label: 'Feedback',
    blurb: 'Status, progress, and identity components that tell people what is happening.',
    cards: [
      { slug: 'badge', title: 'Badge', span: 6, demo: BadgeCardDemo },
      { slug: 'alert', title: 'Alert', span: 6, demo: AlertCardDemo },
      { slug: 'progress', title: 'Progress', span: 6, demo: ProgressCardDemo },
      { slug: 'avatar', title: 'Avatar', span: 6, demo: AvatarCardDemo },
    ],
  },
  {
    category: 'navigation',
    label: 'Navigation',
    blurb: 'Tabs, accordions, steppers, pagination, and the menus that move people through a product.',
    cards: [
      { slug: 'tabs', title: 'Tabs', span: 6, demo: TabsCardDemo },
      { slug: 'accordion', title: 'Accordion', span: 6, demo: AccordionCardDemo },
      { slug: 'stepper', title: 'Stepper', span: 6, demo: StepperCardDemo },
      { slug: 'pagination', title: 'Pagination & Breadcrumb', span: 6, demo: PaginationCardDemo },
    ],
  },
];

interface RegistryComponent {
  slug: string;
  title: string;
  category: string;
}

/* ──────────────────────────────────────────────────────────────────────
 * Section
 * ────────────────────────────────────────────────────────────────────── */

export default function ComponentGrid(): JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const { componentCount, componentRegistry } = siteConfig.customFields as { componentCount: number; componentRegistry: RegistryComponent[] };
  const [activeCategory, setActiveCategory] = useState(TABS[0].category);
  const tab = TABS.find(candidate => candidate.category === activeCategory) ?? TABS[0];
  const members = componentRegistry.filter(component => component.category === tab.category);

  return (
    <section className={styles.section} aria-labelledby="runway-components-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <p className={styles.eyebrow}>Components</p>
          <h2 id="runway-components-title" className={styles.title}>
            {componentCount} live components,
            <br />
            <em>one consistent contract.</em>
          </h2>
          <p className={styles.lede}>
            Every preview below is the real component from <code>@takeoff-ui/react-spar</code>, rendered live. Switch categories, click a card to open its docs, and try them out.
          </p>
        </div>

        <div className={styles.tabs} role="tablist" aria-label="Component categories">
          {TABS.map(candidate => {
            const count = componentRegistry.filter(component => component.category === candidate.category).length;

            return (
              <button
                key={candidate.category}
                type="button"
                role="tab"
                id={`runway-tab-${candidate.category}`}
                aria-selected={candidate.category === activeCategory}
                aria-controls="runway-components-panel"
                className={styles.tab}
                onClick={() => setActiveCategory(candidate.category)}
              >
                {candidate.label}
                <span className={styles.tabCount}>{count}</span>
              </button>
            );
          })}
        </div>

        <div id="runway-components-panel" role="tabpanel" aria-labelledby={`runway-tab-${tab.category}`}>
          <p className={styles.blurb}>{tab.blurb}</p>

          <div className={styles.grid}>
            {tab.cards.map(card => (
              <div key={card.slug} className={`${styles.card} ${styles[`span${card.span}`]} ${card.tall ? styles.tall : ''}`}>
                <div className={styles.cardTitle}>
                  <h4>{card.title}</h4>
                  <Link to={`/docs/components/${card.slug}`} className={styles.cardMono}>
                    Docs →
                  </Link>
                </div>
                <BrowserOnly fallback={<div className={styles.demo} />}>
                  {() => (
                    <ReactSparDemoRoot>
                      <card.demo />
                    </ReactSparDemoRoot>
                  )}
                </BrowserOnly>
              </div>
            ))}
          </div>

          <ul className={styles.chips} aria-label={`All ${tab.label} components`}>
            {members.map(component => (
              <li key={component.slug}>
                <Link to={`/docs/components/${component.slug}`} className={styles.chip}>
                  {component.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.exploreRow}>
          <Link to="/docs/" className={styles.exploreLink}>
            Browse the full component set
            <ArrowRightIconOutlinedRounded width={20} height={20} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
