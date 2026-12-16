import { Card, EmptyState } from '@takeoff-ui/react-spar';
import { AirplaneIconFilledRounded } from '@takeoff-icons/react/airplane';
import styles from './TurnaroundPanel.module.css';

export function TurnaroundPanelEmpty() {
  return (
    <Card className={styles.card}>
      <Card.Body>
        <EmptyState size="small">
          <EmptyState.Icon>
            <AirplaneIconFilledRounded />
          </EmptyState.Icon>
          <EmptyState.Title as="h2">No aircraft at gate C4</EmptyState.Title>
          <EmptyState.Description>The next turnaround appears here when an aircraft reaches the gate.</EmptyState.Description>
        </EmptyState>
      </Card.Body>
    </Card>
  );
}
