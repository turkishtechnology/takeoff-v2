import type { ReactNode } from 'react';
import { describe, it } from 'vitest';

import { Accordion } from '../components/accordion';
import { Alert } from '../components/alert';
import { Avatar } from '../components/avatar';
import { Badge } from '../components/badge';
import { Breadcrumb } from '../components/breadcrumb';
import { Card } from '../components/card';
import { Checkbox } from '../components/checkbox';
import { Chip } from '../components/chip';
import { Divider } from '../components/divider';
import { Field } from '../components/field';
import { Input } from '../components/input';
import { Progress } from '../components/progress';
import { Skeleton } from '../components/skeleton';
import { Spinner } from '../components/spinner';
import { Stepper } from '../components/stepper';
import { Switch } from '../components/switch';
import { Tabs } from '../components/tabs';

import { MODES, expectStoryScreenshot } from './harness';

const row = (children: ReactNode) => <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>{children}</div>;
const stack = (children: ReactNode, width = 480) => <div style={{ display: 'grid', gap: 16, width }}>{children}</div>;

const BADGE_VARIANTS = ['primary', 'secondary', 'neutral', 'info', 'success', 'danger', 'warning'] as const;
const APPEARANCES = ['filled', 'filledLight', 'outlined', 'text'] as const;
const ALERT_VARIANTS = ['info', 'success', 'warning', 'danger'] as const;

// One story per component (or per family): every variant that has its own
// colours or geometry sits in the same frame, so one image covers many states.
// Add a story here when a component ships; see docs/visual-regression.md.
const STORIES: Record<string, ReactNode> = {
  'badge': stack(
    APPEARANCES.map(appearance => (
      <div key={appearance}>
        {row(
          BADGE_VARIANTS.map(variant => (
            <Badge key={variant} variant={variant} appearance={appearance}>
              {variant}
            </Badge>
          )),
        )}
      </div>
    )),
    640,
  ),
  'alert': stack(
    ALERT_VARIANTS.flatMap(variant =>
      (['filledLight', 'outlined'] as const).map(appearance => (
        <Alert key={`${variant}-${appearance}`} variant={variant} appearance={appearance}>
          <Alert.Content>
            <Alert.Title>Gate changed</Alert.Title>
            <Alert.Description>Your flight now departs from gate A8.</Alert.Description>
          </Alert.Content>
        </Alert>
      )),
    ),
  ),
  'avatar': row(
    <>
      <Avatar size="small" name="Ada Lovelace">
        <Avatar.Fallback />
      </Avatar>
      <Avatar name="Grace Hopper">
        <Avatar.Fallback />
      </Avatar>
      <Avatar size="large" rounded name="Alan Turing">
        <Avatar.Fallback />
      </Avatar>
      <Avatar.Group>
        <Avatar name="A B">
          <Avatar.Fallback />
        </Avatar>
        <Avatar name="C D">
          <Avatar.Fallback />
        </Avatar>
        <Avatar name="E F">
          <Avatar.Fallback />
        </Avatar>
      </Avatar.Group>
    </>,
  ),
  'card': stack(
    <Card>
      <Card.Header>
        <Card.Title>Istanbul to London</Card.Title>
      </Card.Header>
      <Card.Body>
        <Card.Description>Departs 09:30, arrives 11:05. One checked bag included.</Card.Description>
      </Card.Body>
      <Card.Footer>Economy</Card.Footer>
    </Card>,
    360,
  ),
  'checkbox-switch': row(
    <>
      <Checkbox aria-label="Unchecked">
        <Checkbox.Indicator />
      </Checkbox>
      <Checkbox aria-label="Checked" defaultChecked>
        <Checkbox.Indicator />
      </Checkbox>
      <Checkbox aria-label="Indeterminate" indeterminate>
        <Checkbox.Indicator />
      </Checkbox>
      <Checkbox aria-label="Invalid" invalid>
        <Checkbox.Indicator />
      </Checkbox>
      <Checkbox aria-label="Disabled" disabled defaultChecked>
        <Checkbox.Indicator />
      </Checkbox>
      <Switch aria-label="Off">
        <Switch.Indicator />
      </Switch>
      <Switch aria-label="On" defaultChecked>
        <Switch.Indicator />
      </Switch>
      <Switch aria-label="Disabled" disabled defaultChecked>
        <Switch.Indicator />
      </Switch>
    </>,
  ),
  'progress': stack(
    <>
      <Progress value={33} aria-label="Small" />
      <Progress size="large" value={66} aria-label="Large" />
      <Progress value={40} aria-label="With value">
        <Progress.Track />
        <Progress.Value>%40</Progress.Value>
      </Progress>
      <Progress appearance="circular" value={66} aria-label="Circular">
        <Progress.Track />
        <Progress.Value>%66</Progress.Value>
      </Progress>
    </>,
    320,
  ),
  'spinner-skeleton': row(
    <>
      <Spinner aria-label="Loading" />
      <Skeleton style={{ width: 160, height: 16 }} animation="none" />
      <Skeleton style={{ width: 48, height: 48 }} shape="circle" animation="none" />
    </>,
  ),
  'chip': row(
    <>
      <Chip>Default</Chip>
      <Chip variant="success" appearance="filledLight">
        Success
      </Chip>
      <Chip variant="danger" appearance="outlined">
        Danger
      </Chip>
    </>,
  ),
  'divider': stack(
    <>
      <Divider />
      <Divider appearance="dashed" />
    </>,
    320,
  ),
  'input': stack(
    <>
      <Field>
        <Field.Label>Full name</Field.Label>
        <Input>
          <Input.Field placeholder="As on passport" />
        </Input>
        <Field.Description>Used on your boarding pass.</Field.Description>
      </Field>
      <Field>
        <Field.Label>Email</Field.Label>
        <Input>
          <Input.Field defaultValue="ada@example.com" />
          <Input.ClearButton />
        </Input>
      </Field>
      <Field invalid>
        <Field.Label>Seat</Field.Label>
        <Input invalid>
          <Input.Field defaultValue="99Z" />
        </Input>
        <Field.ErrorMessage>Seat does not exist.</Field.ErrorMessage>
      </Field>
      <Field disabled>
        <Field.Label>Locked</Field.Label>
        <Input>
          <Input.Field defaultValue="Read only" />
        </Input>
      </Field>
    </>,
    360,
  ),
  'tabs': stack(
    <Tabs defaultValue="a">
      <Tabs.List>
        <Tabs.Trigger value="a">Flights</Tabs.Trigger>
        <Tabs.Trigger value="b">Hotels</Tabs.Trigger>
        <Tabs.Trigger value="c" disabled>
          Cars
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="a">Flight search</Tabs.Content>
      <Tabs.Content value="b">Hotel search</Tabs.Content>
    </Tabs>,
    360,
  ),
  'accordion': stack(
    <Accordion type="grouped" defaultValue={['one']}>
      <Accordion.Item value="one">
        <Accordion.Header>
          <Accordion.Trigger>
            Baggage
            <Accordion.Indicator />
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content>One checked bag up to 23 kg.</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="two">
        <Accordion.Header>
          <Accordion.Trigger>
            Meals
            <Accordion.Indicator />
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content>Served on flights over two hours.</Accordion.Content>
      </Accordion.Item>
    </Accordion>,
    360,
  ),
  'breadcrumb': (
    <Breadcrumb>
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#">Home</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#">Flights</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Page>Checkout</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb>
  ),
  'stepper': stack(
    <Stepper defaultActive={1}>
      {['Search', 'Passengers', 'Payment'].map(title => (
        <Stepper.Item key={title}>
          <Stepper.Title>{title}</Stepper.Title>
          <Stepper.Description>Step details</Stepper.Description>
        </Stepper.Item>
      ))}
    </Stepper>,
    480,
  ),
};

describe('Components (visual)', () => {
  describe.each(MODES)('$id', mode => {
    it.each(Object.keys(STORIES))('%s', async name => {
      await expectStoryScreenshot(name, mode, STORIES[name]);
    });
  });
});
