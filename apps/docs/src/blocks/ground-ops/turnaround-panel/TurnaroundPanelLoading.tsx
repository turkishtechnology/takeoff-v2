import { Card, Skeleton } from '@takeoff-ui/react-spar';
import styles from './TurnaroundPanel.module.css';

export function TurnaroundPanelLoading() {
  return (
    <Card className={styles.card} role="status" aria-busy="true" aria-label="Loading turnaround">
      <Card.Header headerType="light">
        <div className={styles.header}>
          <Skeleton width="12rem" height="1.5rem" />
        </div>
      </Card.Header>
      <Card.Body>
        <div className={styles.body}>
          <Skeleton height="4rem" />
          <Skeleton height="2rem" />
          <Skeleton height="16rem" />
        </div>
      </Card.Body>
    </Card>
  );
}
