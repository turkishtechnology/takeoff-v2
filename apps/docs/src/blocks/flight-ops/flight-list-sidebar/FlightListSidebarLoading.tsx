import { Listbox, Skeleton } from '@takeoff-ui/react-spar';
import styles from './FlightListSidebar.module.css';

export function FlightListSidebarLoading() {
  return (
    <Listbox className={styles.list}>
      <Listbox.Header>
        <Listbox.Title>Flights</Listbox.Title>
      </Listbox.Header>
      <div className={styles.body} role="status" aria-busy="true" aria-label="Loading flights">
        <Skeleton height="2.5rem" />
        {Array.from({ length: 7 }, (_, index) => (
          <Skeleton key={index} height="3.25rem" />
        ))}
      </div>
    </Listbox>
  );
}
