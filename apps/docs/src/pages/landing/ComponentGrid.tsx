import type { JSX, ReactNode } from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import BrowserOnly from '@docusaurus/BrowserOnly';
import { Alert, Avatar, Badge, Button, Calendar, Field, Input, Progress, Rating, Select, Slider, Stepper, Switch, Table, Tabs } from '@takeoff-ui/react-spar';
import { ReactSparDemoRoot } from '@site/src/components/ReactSparDocs';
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

const TABLE_DATA = [
  { id: '1', flight: 'TK1980', from: 'IST', to: 'LHR', status: 'On time' },
  { id: '2', flight: 'TK1', from: 'IST', to: 'JFK', status: 'Boarding' },
  { id: '3', flight: 'TK162', from: 'ESB', to: 'IST', status: 'Delayed' },
];

const TABLE_COLUMNS = [
  { id: 'flight', header: 'Flight', accessor: 'flight' },
  { id: 'from', header: 'From', accessor: 'from' },
  { id: 'to', header: 'To', accessor: 'to' },
  { id: 'status', header: 'Status', accessor: 'status' },
];

function Tile({ area, children, center = true }: { area: string; children: ReactNode; center?: boolean }): JSX.Element {
  return <div className={`${styles.tile} ${styles[area]} ${center ? styles.center : ''}`}>{children}</div>;
}

function Collage(): JSX.Element {
  return (
    <div className={styles.bento}>
      <Tile area="calendar">
        <Calendar />
      </Tile>

      <Tile area="table">
        <Table data={TABLE_DATA} columns={TABLE_COLUMNS} getRowId={row => row.id} size="small" striped />
      </Tile>

      <Tile area="buttons">
        <div className={styles.column}>
          <div className={styles.row}>
            <Button variant="primary" appearance="filled" startContent={<TakeoffRocketIconOutlinedRounded width={16} height={16} />}>
              Book flight
            </Button>
            <Button variant="neutral" appearance="outlined" startContent={<ShoppingBagIconOutlinedRounded width={16} height={16} />}>
              Baggage
            </Button>
            <Button variant="neutral" appearance="text">
              Cancel
            </Button>
          </div>
          <div className={styles.row}>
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
      </Tile>

      <Tile area="alert">
        <Alert variant="info" appearance="outlined">
          <Alert.Content>
            <Alert.Title>Gate changed</Alert.Title>
            <Alert.Description>Your flight now departs from gate A8.</Alert.Description>
          </Alert.Content>
        </Alert>
      </Tile>

      <Tile area="stepper">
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
      </Tile>

      <Tile area="tabs" center={false}>
        <Tabs defaultValue="overview">
          <Tabs.List aria-label="Booking details">
            <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
            <Tabs.Trigger value="passengers">Passengers</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="overview">
            <p className={styles.tabText}>Istanbul to London · TK1985 · 08:30</p>
          </Tabs.Content>
          <Tabs.Content value="passengers">
            <p className={styles.tabText}>2 passengers · seats 12A and 12B</p>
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
          <Progress value={66} aria-label="Check-in progress" />
        </div>
      </Tile>

      <Tile area="form">
        <div className={styles.column}>
          <Field>
            <Field.Label>Departure airport</Field.Label>
            <Input>
              <Input.Field defaultValue="Istanbul (IST)" />
            </Input>
          </Field>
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
      </Tile>

      <Tile area="controls">
        <div className={styles.column}>
          <Field className={styles.switchRow}>
            <Field.Label>Flexible dates</Field.Label>
            <Switch defaultChecked>
              <Switch.Indicator />
            </Switch>
          </Field>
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
      </Tile>

      <Tile area="rating">
        <Field>
          <Field.Label>Rate your flight</Field.Label>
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
          <p className={styles.eyebrow}>Components</p>
          <h2 id="runway-components-title" className={styles.title}>
            {componentCount} components,
            <br />
            <em>one consistent contract.</em>
          </h2>
          <p className={styles.lede}>
            Forms, data, feedback, and navigation share the same tokens, the same compound API, and the same accessibility behavior. Everything below is the real component.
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
            Browse the full component set
            <ArrowRightIconOutlinedRounded width={20} height={20} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
