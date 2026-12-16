import { Card, Skeleton } from '@takeoff-ui/react-spar';
import styles from './FlightProgressHeader.module.css';

export function FlightProgressHeaderLoading() {
  return (
    <Card className={styles.card} role="status" aria-busy="true" aria-label="Loading flight">
      <Card.Header headerType="light">
        <div className={styles.header}>
          <Skeleton width="10rem" height="1.5rem" />
          <Skeleton width="14rem" height="1.5rem" />
          <Skeleton className={styles.details} height="1.5rem" />
        </div>
      </Card.Header>
      <Card.Body>
        <div className={styles.trip}>
          <div className={styles.airport}>
            <Skeleton width="7rem" height="1rem" />
            <Skeleton width="6rem" height="1.5rem" />
            <Skeleton width="10rem" height="6rem" />
          </div>
          <div className={styles.path}>
            <Skeleton height="6rem" />
          </div>
          <div className={styles.airport}>
            <Skeleton width="7rem" height="1rem" />
            <Skeleton width="6rem" height="1.5rem" />
            <Skeleton width="10rem" height="6rem" />
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
