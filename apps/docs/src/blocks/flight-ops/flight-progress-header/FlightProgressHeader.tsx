import { Badge, Button, Card, Description, Sign } from '@takeoff-ui/react-spar';
import { AirplaneIconFilledRounded } from '@takeoff-icons/react/airplane';
import { FlightPath } from './FlightPath';
import styles from './FlightProgressHeader.module.css';

// Made-up sample data. Replace it with your own flight; times are already formatted, in UTC.
const flight = {
  number: 'ZZ204',
  callsign: 'ZZZ204',
  planId: '1',
  aircraft: 'A321',
  registration: 'XX-ABC',
  pax: 164,
  departure: { date: 'Mon, 4 May', icao: 'LTFM', iata: 'IST', scheduled: '09:10', actual: '09:45', delayMin: 35, taxi: '15m' },
  arrival: { date: 'Mon, 4 May', icao: 'LTBJ', iata: 'ADB', scheduled: '10:35', estimated: '11:02', delayMin: 27, taxi: '10m' },
  phases: [
    { name: 'OUT', time: '09:45' },
    { name: 'OFF', time: '10:00' },
    { name: 'ON', time: null },
    { name: 'IN', time: null },
  ],
  progress: 0.52,
  blockTime: '1h 25m',
  tripTime: '52m',
};

// On time below 15 minutes, amber from 15, red from 60. Adjust to your operation.
function delayStatus(minutes: number) {
  if (minutes >= 60) return 'danger';
  if (minutes >= 15) return 'warning';
  return 'success';
}

function DelayBadge({ minutes }: { minutes: number }) {
  return (
    <Badge size="small" appearance="filledLight" variant={delayStatus(minutes)}>
      {minutes >= 15 ? `DLY +${minutes}` : 'On time'}
    </Badge>
  );
}

export function FlightProgressHeader() {
  return (
    <Card className={styles.card}>
      <Card.Header headerType="light">
        <div className={styles.header}>
          <div className={styles.identity}>
            <Sign variant="neutral" appearance="outlinedLight" size="small">
              <AirplaneIconFilledRounded />
            </Sign>
            <Card.Title level={2}>{flight.number}</Card.Title>
            <span className={styles.muted}>{flight.callsign}</span>
          </div>

          <ol className={styles.phases} aria-label="Flight phases">
            {flight.phases.map(phase => (
              <li key={phase.name}>
                <Badge size="small" appearance={phase.time ? 'filledLight' : 'outlined'} variant={phase.time ? 'success' : 'neutral'}>
                  {phase.time ? `${phase.name} ${phase.time}` : phase.name}
                </Badge>
              </li>
            ))}
          </ol>

          <Button className={styles.action} size="small" variant="neutral" appearance="outlined">
            Open briefing
          </Button>

          <Description className={styles.details} columns={4} aria-label="Flight details">
            <Description.Item>
              <Description.Label>Plan ID</Description.Label>
              <Description.Value>{flight.planId}</Description.Value>
            </Description.Item>
            <Description.Item>
              <Description.Label>Aircraft</Description.Label>
              <Description.Value>{flight.aircraft}</Description.Value>
            </Description.Item>
            <Description.Item>
              <Description.Label>REG</Description.Label>
              <Description.Value>{flight.registration}</Description.Value>
            </Description.Item>
            <Description.Item>
              <Description.Label>PAX</Description.Label>
              <Description.Value>{flight.pax}</Description.Value>
            </Description.Item>
          </Description>
        </div>
      </Card.Header>

      <Card.Body>
        <div className={styles.trip}>
          <section className={styles.airport} aria-label="Departure">
            <span className={styles.muted}>{flight.departure.date} · UTC</span>
            <span className={styles.code}>
              {flight.departure.icao} <span className={styles.muted}>{flight.departure.iata}</span>
            </span>
            <Description type="aligned" separator="">
              <Description.Item>
                <Description.Label>STD</Description.Label>
                <Description.Value>
                  <span className={styles.time}>{flight.departure.scheduled}</span>
                </Description.Value>
              </Description.Item>
              <Description.Item>
                <Description.Label>ATD</Description.Label>
                <Description.Value>
                  <span className={styles.time}>{flight.departure.actual}</span> <DelayBadge minutes={flight.departure.delayMin} />
                </Description.Value>
              </Description.Item>
              <Description.Item>
                <Description.Label>Taxi out</Description.Label>
                <Description.Value>{flight.departure.taxi}</Description.Value>
              </Description.Item>
            </Description>
          </section>

          <FlightPath progress={flight.progress} status={delayStatus(flight.arrival.delayMin)} label={`En route, ${Math.round(flight.progress * 100)}%`}>
            <span>Block time {flight.blockTime}</span>
            <span>Trip time {flight.tripTime}</span>
          </FlightPath>

          <section className={styles.airport} aria-label="Arrival">
            <span className={styles.muted}>{flight.arrival.date} · UTC</span>
            <span className={styles.code}>
              {flight.arrival.icao} <span className={styles.muted}>{flight.arrival.iata}</span>
            </span>
            <Description type="aligned" separator="">
              <Description.Item>
                <Description.Label>STA</Description.Label>
                <Description.Value>
                  <span className={styles.time}>{flight.arrival.scheduled}</span>
                </Description.Value>
              </Description.Item>
              <Description.Item>
                <Description.Label>ETA</Description.Label>
                <Description.Value>
                  <span className={styles.time}>{flight.arrival.estimated}</span> <DelayBadge minutes={flight.arrival.delayMin} />
                </Description.Value>
              </Description.Item>
              <Description.Item>
                <Description.Label>Taxi in</Description.Label>
                <Description.Value>{flight.arrival.taxi}</Description.Value>
              </Description.Item>
            </Description>
          </section>
        </div>
      </Card.Body>
    </Card>
  );
}
