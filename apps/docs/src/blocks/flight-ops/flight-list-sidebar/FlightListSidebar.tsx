import { useState } from 'react';
import { Badge, Button, EmptyState, Listbox } from '@takeoff-ui/react-spar';
import { KeepIconFilledRounded, KeepIconOutlinedRounded } from '@takeoff-icons/react/keep';
import styles from './FlightListSidebar.module.css';

interface Flight {
  number: string;
  registration: string;
  origin: string;
  destination: string;
  departure: string;
  arrival: string;
  /** Days between departure and arrival, when the flight lands on another day. */
  arrivalDay?: number;
  phase: 'To plan' | 'Released' | 'Airborne' | 'Landed';
  critical?: number;
  warning?: number;
}

// Made-up sample data. Replace it with your own flights; times are already formatted, in UTC.
const flights: Flight[] = [
  { number: 'ZZ204', registration: 'XX-ABC', origin: 'LTFM', destination: 'LTBJ', departure: '09:10', arrival: '10:35', phase: 'Airborne', warning: 1 },
  { number: 'ZZ318', registration: 'XX-ABD', origin: 'LTFM', destination: 'EDDF', departure: '08:20', arrival: '11:30', phase: 'Airborne' },
  { number: 'ZZ512', registration: 'XX-ABE', origin: 'LTFM', destination: 'EGLL', departure: '12:45', arrival: '16:50', phase: 'To plan', critical: 2 },
  { number: 'ZZ77', registration: 'XX-ABF', origin: 'LTFM', destination: 'KJFK', departure: '17:30', arrival: '04:25', arrivalDay: 1, phase: 'To plan' },
  { number: 'ZZ641', registration: 'XX-ABG', origin: 'LTAC', destination: 'LTFM', departure: '11:15', arrival: '12:30', phase: 'Released' },
  { number: 'ZZ890', registration: 'XX-ABH', origin: 'LTFM', destination: 'LFPG', departure: '11:40', arrival: '15:20', phase: 'Released', warning: 3 },
  { number: 'ZZ133', registration: 'XX-ABJ', origin: 'LTAI', destination: 'LTFM', departure: '06:05', arrival: '07:25', phase: 'Landed' },
];

const phases = ['To plan', 'Released', 'Airborne', 'Landed'];

function matches(flight: Flight, query: string) {
  return [flight.number, flight.registration, flight.origin, flight.destination].some(value => value.includes(query.trim().toUpperCase()));
}

function FlightItem({ flight }: { flight: Flight }) {
  return (
    <Listbox.Item
      value={flight.number}
      textValue={flight.number}
      description={
        <span className={styles.route}>
          <span>
            {flight.origin} <span className={styles.time}>{flight.departure}</span>
          </span>
          <span className={styles.line} />
          <span>
            {flight.destination}{' '}
            <span className={styles.time}>
              {flight.arrival}
              {flight.arrivalDay ? ` +${flight.arrivalDay}` : null}
            </span>
          </span>
        </span>
      }
    >
      <span className={styles.flight}>
        <span className={styles.number}>{flight.number}</span>
        <span className={styles.registration}>{flight.registration}</span>
        {/* Only the most severe alerts are shown. */}
        {flight.critical ? (
          <Badge size="small" variant="danger" appearance="filledLight">
            {flight.critical} critical
          </Badge>
        ) : flight.warning ? (
          <Badge size="small" variant="warning" appearance="filledLight">
            {flight.warning} {flight.warning === 1 ? 'warning' : 'warnings'}
          </Badge>
        ) : null}
      </span>
    </Listbox.Item>
  );
}

export function FlightListSidebar() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('ZZ204');
  const [pinned, setPinned] = useState(['ZZ512']);

  const isPinned = pinned.includes(selected);
  const visible = flights.filter(flight => matches(flight, query));
  // A pinned flight moves from its phase to the top of the list.
  const groups = [
    { label: 'Pinned', flights: visible.filter(flight => pinned.includes(flight.number)) },
    ...phases.map(phase => ({ label: phase, flights: visible.filter(flight => flight.phase === phase && !pinned.includes(flight.number)) })),
  ].filter(group => group.flights.length > 0);

  return (
    <Listbox className={styles.list} value={selected} onValueChange={value => setSelected(value as string)}>
      <Listbox.Header>
        <Listbox.Subheading>
          Showing {visible.length} of {flights.length} · UTC
        </Listbox.Subheading>
        <Listbox.Title>Flights</Listbox.Title>
        <Button
          size="small"
          variant="neutral"
          appearance="outlined"
          startContent={isPinned ? <KeepIconFilledRounded /> : <KeepIconOutlinedRounded />}
          pressed={isPinned}
          onPressedChange={pressed => setPinned(pressed ? [...pinned, selected] : pinned.filter(number => number !== selected))}
        >
          Pin {selected}
        </Button>
      </Listbox.Header>

      <Listbox.Search placeholder="Flight, registration or airport" aria-label="Search flights" value={query} onValueChange={setQuery} />

      {groups.length > 0 ? (
        <Listbox.Content>
          {groups.map(group => (
            <Listbox.Group key={group.label}>
              <Listbox.GroupLabel>
                {group.label} ({group.flights.length})
              </Listbox.GroupLabel>
              {group.flights.map(flight => (
                <FlightItem key={flight.number} flight={flight} />
              ))}
            </Listbox.Group>
          ))}
        </Listbox.Content>
      ) : (
        <Listbox.Empty>
          <EmptyState size="small">
            <EmptyState.Title as="h3">No flights match “{query.trim()}”</EmptyState.Title>
            <EmptyState.Description>Try a flight number, a registration or an ICAO code.</EmptyState.Description>
            <EmptyState.Actions>
              <Button size="small" variant="neutral" appearance="outlined" onClick={() => setQuery('')}>
                Clear search
              </Button>
            </EmptyState.Actions>
          </EmptyState>
        </Listbox.Empty>
      )}
    </Listbox>
  );
}
