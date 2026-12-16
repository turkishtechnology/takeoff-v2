import { Card, EmptyState } from '@takeoff-ui/react-spar';
import { AirplaneIconFilledRounded } from '@takeoff-icons/react/airplane';
import styles from './FlightProgressHeader.module.css';

export function FlightProgressHeaderEmpty() {
  return (
    <Card className={styles.card}>
      <Card.Body>
        <EmptyState size="small">
          <EmptyState.Icon>
            <AirplaneIconFilledRounded />
          </EmptyState.Icon>
          <EmptyState.Title as="h2">No flight selected</EmptyState.Title>
          <EmptyState.Description>Select a flight from the list to see its progress.</EmptyState.Description>
        </EmptyState>
      </Card.Body>
    </Card>
  );
}
