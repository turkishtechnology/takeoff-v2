import type { JSX, ReactNode } from 'react';
import Link from '@docusaurus/Link';
import { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import BrowserOnly from '@docusaurus/BrowserOnly';
import { Alert, Avatar, Badge, Button, Calendar, Field, Input, Progress, Rating, Select, Slider, Stepper, Switch, Table, Tabs } from '@takeoff-ui/react-spar';
import { ReactSparDemoRoot } from '@site/src/components/ReactSparDocs';
import { arSA, de, enUS, fr, tr } from 'react-day-picker/locale';
import { ArrowRightIconOutlinedRounded } from '@takeoff-icons/react/arrow-right';
import { ShoppingBagIconOutlinedRounded } from '@takeoff-icons/react/shopping-bag';
import { TakeoffRocketIconOutlinedRounded } from '@takeoff-icons/react/takeoff-rocket';
import styles from './ComponentGrid.module.css';

/*
 * ComponentGrid — a bento collage of real `@takeoff-ui/react-spar` components at
 * different sizes. It is a showcase, not a catalogue: no tabs, no lists, just the
 * library's range in one composition. Everything is the real component, so it
 * follows light/dark mode and RTL like the rest of the site.
 */

function Tile({ area, children, center = true }: { area: string; children: ReactNode; center?: boolean }): JSX.Element {
  return <div className={`${styles.tile} ${styles[area]} ${center ? styles.center : ''}`}>{children}</div>;
}

// Month and weekday names in the language being read.
const CALENDAR_LOCALES = { en: enUS, tr, de, fr, ar: arSA } as const;

function Collage(): JSX.Element {
  const { i18n } = useDocusaurusContext();
  const calendarLocale = CALENDAR_LOCALES[i18n.currentLocale as keyof typeof CALENDAR_LOCALES] ?? enUS;
  // Built here rather than at module level, so translate() runs at render.
  const onTime = translate({
    id: 'landing.grid.demo.status.onTime',
    message: 'On time',
    description: 'Demo content inside the live component collage on the landing page (a flight booking)',
  });
  const delayed = translate({
    id: 'landing.grid.demo.status.delayed',
    message: 'Delayed',
    description: 'Demo content inside the live component collage on the landing page (a flight booking)',
  });
  const passengers = translate({
    id: 'landing.grid.demo.passengers',
    message: 'Passengers',
    description: 'Demo content inside the live component collage on the landing page (a flight booking)',
  });
  const economy = translate({ id: 'landing.grid.demo.cabin.economy', message: 'Economy', description: 'Demo cabin class option in the landing component collage' });
  const business = translate({ id: 'landing.grid.demo.cabin.business', message: 'Business', description: 'Demo cabin class option in the landing component collage' });
  const firstClass = translate({ id: 'landing.grid.demo.cabin.first', message: 'First class', description: 'Demo cabin class option in the landing component collage' });
  const tableData = [
    { id: '1', flight: 'TK1980', from: 'IST', to: 'LHR', status: onTime },
    {
      id: '2',
      flight: 'TK1',
      from: 'IST',
      to: 'JFK',
      status: translate({
        id: 'landing.grid.demo.status.boarding',
        message: 'Boarding',
        description: 'Demo content inside the live component collage on the landing page (a flight booking)',
      }),
    },
    { id: '3', flight: 'TK162', from: 'ESB', to: 'IST', status: delayed },
  ];
  const tableColumns = [
    {
      id: 'flight',
      header: translate({ id: 'landing.grid.demo.table.flight', message: 'Flight', description: 'Table column header in the landing component collage' }),
      accessor: 'flight',
    },
    {
      id: 'from',
      header: translate({ id: 'landing.grid.demo.table.from', message: 'From', description: 'Table column header (departure airport) in the landing component collage' }),
      accessor: 'from',
    },
    {
      id: 'to',
      header: translate({ id: 'landing.grid.demo.table.to', message: 'To', description: 'Table column header (arrival airport) in the landing component collage' }),
      accessor: 'to',
    },
    {
      id: 'status',
      header: translate({ id: 'landing.grid.demo.table.status', message: 'Status', description: 'Table column header (flight status) in the landing component collage' }),
      accessor: 'status',
    },
  ];

  return (
    <div className={styles.bento}>
      <Tile area="calendar">
        <Calendar locale={calendarLocale} />
      </Tile>

      <Tile area="table">
        <Table data={tableData} columns={tableColumns} getRowId={row => row.id} size="small" striped />
      </Tile>

      <Tile area="buttons">
        <div className={styles.column}>
          <div className={styles.row}>
            <Button variant="primary" appearance="filled" startContent={<TakeoffRocketIconOutlinedRounded width={16} height={16} />}>
              {translate({
                id: 'landing.grid.demo.bookFlight',
                message: 'Book flight',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Button>
            <Button variant="neutral" appearance="outlined" startContent={<ShoppingBagIconOutlinedRounded width={16} height={16} />}>
              {translate({
                id: 'landing.grid.demo.baggage',
                message: 'Baggage',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Button>
            <Button variant="neutral" appearance="text">
              {translate({
                id: 'landing.grid.demo.cancel',
                message: 'Cancel',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Button>
          </div>
          <div className={styles.row}>
            <Badge variant="info" appearance="filledLight">
              {onTime}
            </Badge>
            <Badge variant="success" appearance="filledLight">
              {translate({
                id: 'landing.grid.demo.status.confirmed',
                message: 'Confirmed',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Badge>
            <Badge variant="warning" appearance="filledLight">
              {delayed}
            </Badge>
            <Badge variant="danger" appearance="filledLight">
              {translate({
                id: 'landing.grid.demo.status.cancelled',
                message: 'Cancelled',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Badge>
          </div>
        </div>
      </Tile>

      <Tile area="alert">
        <Alert variant="info" appearance="outlined">
          <Alert.Content>
            <Alert.Title>
              {translate({
                id: 'landing.grid.demo.alert.title',
                message: 'Gate changed',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Alert.Title>
            <Alert.Description>
              {translate({
                id: 'landing.grid.demo.alert.description',
                message: 'Your flight now departs from gate A8.',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Alert.Description>
          </Alert.Content>
        </Alert>
      </Tile>

      <Tile area="stepper">
        <Stepper active={1}>
          <Stepper.Item>
            <Stepper.Title>
              {translate({
                id: 'landing.grid.demo.stepper.flight',
                message: 'Flight',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Stepper.Title>
            <Stepper.Description>
              {translate({
                id: 'landing.grid.demo.stepper.chooseRoute',
                message: 'Choose route',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Stepper.Description>
          </Stepper.Item>
          <Stepper.Item>
            <Stepper.Title>{passengers}</Stepper.Title>
            <Stepper.Description>
              {translate({
                id: 'landing.grid.demo.stepper.travelerDetails',
                message: 'Traveler details',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Stepper.Description>
          </Stepper.Item>
          <Stepper.Item>
            <Stepper.Title>
              {translate({
                id: 'landing.grid.demo.stepper.payment',
                message: 'Payment',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Stepper.Title>
            <Stepper.Description>
              {translate({
                id: 'landing.grid.demo.stepper.cardOrMiles',
                message: 'Card or miles',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Stepper.Description>
          </Stepper.Item>
        </Stepper>
      </Tile>

      <Tile area="tabs" center={false}>
        <Tabs defaultValue="overview">
          <Tabs.List
            aria-label={translate({
              id: 'landing.grid.demo.tabs.label',
              message: 'Booking details',
              description: 'Accessible name of the demo tab list in the landing component collage',
            })}
          >
            <Tabs.Trigger value="overview">
              {translate({
                id: 'landing.grid.demo.tabs.overview',
                message: 'Overview',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Tabs.Trigger>
            <Tabs.Trigger value="passengers">{passengers}</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="overview">
            <p className={styles.tabText}>
              {translate({
                id: 'landing.grid.demo.tabs.overviewText',
                message: 'Istanbul to London · TK1985 · 08:30',
                description: 'Demo trip summary in the landing component collage; keep the flight number and time',
              })}
            </p>
          </Tabs.Content>
          <Tabs.Content value="passengers">
            <p className={styles.tabText}>
              {translate({
                id: 'landing.grid.demo.tabs.passengersText',
                message: '2 passengers · seats 12A and 12B',
                description: 'Demo passenger summary in the landing component collage; keep the seat numbers',
              })}
            </p>
          </Tabs.Content>
        </Tabs>
      </Tile>

      <Tile area="people">
        <div className={styles.column}>
          <div className={styles.row}>
            <Avatar name="Ada Lovelace" size="base" rounded>
              <Avatar.Fallback>AL</Avatar.Fallback>
              <Avatar.Badge variant="success" />
            </Avatar>
            <Avatar name="Grace Hopper" size="base" appearance="filledLight" variant="info" rounded>
              <Avatar.Fallback>GH</Avatar.Fallback>
            </Avatar>
            <Avatar name="Alan Turing" size="base" appearance="filledLight" variant="warning" rounded>
              <Avatar.Fallback>AT</Avatar.Fallback>
            </Avatar>
          </div>
          <Progress
            value={66}
            aria-label={translate({
              id: 'landing.grid.demo.progress.label',
              message: 'Check-in progress',
              description: 'Accessible name of the demo progress bar in the landing component collage',
            })}
          />
        </div>
      </Tile>

      <Tile area="form">
        <div className={styles.column}>
          <Field>
            <Field.Label>
              {translate({
                id: 'landing.grid.demo.form.departureAirport',
                message: 'Departure airport',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Field.Label>
            <Input>
              <Input.Field
                defaultValue={translate({
                  id: 'landing.grid.demo.form.departureValue',
                  message: 'Istanbul (IST)',
                  description: 'Prefilled demo value of the departure airport field; keep the airport code',
                })}
              />
            </Input>
          </Field>
          <Field>
            <Field.Label>
              {translate({
                id: 'landing.grid.demo.form.cabin',
                message: 'Cabin',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Field.Label>
            <Select defaultValue="business">
              <Select.Trigger
                placeholder={translate({
                  id: 'landing.grid.demo.form.cabinPlaceholder',
                  message: 'Pick a cabin',
                  description: 'Placeholder of the demo cabin select in the landing component collage',
                })}
              />
              <Select.Content>
                <Select.Item value="economy" label={economy}>
                  {economy}
                </Select.Item>
                <Select.Item value="business" label={business}>
                  {business}
                </Select.Item>
                <Select.Item value="first" label={firstClass}>
                  {firstClass}
                </Select.Item>
              </Select.Content>
            </Select>
          </Field>
        </div>
      </Tile>

      <Tile area="controls">
        <div className={styles.column}>
          <Field className={styles.switchRow}>
            <Field.Label>
              {translate({
                id: 'landing.grid.demo.controls.flexibleDates',
                message: 'Flexible dates',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Field.Label>
            <Switch defaultChecked>
              <Switch.Indicator />
            </Switch>
          </Field>
          <Field>
            <Field.Label>
              {translate({
                id: 'landing.grid.demo.controls.cabinTemperature',
                message: 'Cabin temperature',
                description: 'Demo content inside the live component collage on the landing page (a flight booking)',
              })}
            </Field.Label>
            <Slider defaultValue={22} min={16} max={28} step={0.5} formatValue={(v: number) => `${v}°C`}>
              <Slider.Track>
                <Slider.Range />
                <Slider.Thumb />
              </Slider.Track>
              <Slider.Value />
            </Slider>
          </Field>
        </div>
      </Tile>

      <Tile area="rating">
        <Field>
          <Field.Label>
            {translate({
              id: 'landing.grid.demo.rating.label',
              message: 'Rate your flight',
              description: 'Demo content inside the live component collage on the landing page (a flight booking)',
            })}
          </Field.Label>
          <Rating defaultValue={4} showValue />
        </Field>
      </Tile>
    </div>
  );
}

export default function ComponentGrid(): JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const { componentCount } = siteConfig.customFields as { componentCount: number };

  return (
    <section className={styles.section} aria-labelledby="runway-components-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <p className={styles.eyebrow}>{translate({ id: 'landing.grid.eyebrow', message: 'Components', description: 'Eyebrow of the component showcase on the landing page' })}</p>
          <h2 id="runway-components-title" className={styles.title}>
            {translate(
              {
                id: 'landing.grid.title.line1',
                message: '{count} components,',
                description:
                  'Component showcase title, line 1 of 2; {count} is the number of components. Whole sentence: "{count} components, | one consistent contract." Line 2 is emphasized.',
              },
              { count: componentCount },
            )}
            <br />
            <em>
              {translate({
                id: 'landing.grid.title.line2',
                message: 'one consistent contract.',
                description: 'Component showcase title, line 2 of 2 (emphasized). Whole sentence: "{count} components, | one consistent contract."',
              })}
            </em>
          </h2>
          <p className={styles.lede}>
            {translate({
              id: 'landing.grid.lede',
              message:
                'Forms, data, feedback, and navigation share the same tokens, the same compound API, and the same accessibility behavior. Everything below is the real component.',
              description: 'Paragraph of the component showcase on the landing page',
            })}
          </p>
        </div>

        <BrowserOnly fallback={<div className={styles.bento} />}>
          {() => (
            <ReactSparDemoRoot>
              <Collage />
            </ReactSparDemoRoot>
          )}
        </BrowserOnly>

        <div className={styles.exploreRow}>
          <Link to="/docs/" className={styles.exploreLink}>
            {translate({ id: 'landing.grid.browseAll', message: 'Browse the full component set', description: 'Link under the landing component showcase to the component docs' })}
            <ArrowRightIconOutlinedRounded width={20} height={20} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
