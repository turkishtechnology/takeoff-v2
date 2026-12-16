import { EmptyState, Listbox } from '@takeoff-ui/react-spar';
import { AirplaneIconFilledRounded } from '@takeoff-icons/react/airplane';
import styles from './FlightListSidebar.module.css';

export function FlightListSidebarEmpty() {
  return (
    <Listbox className={styles.list}>
      <Listbox.Header>
        <Listbox.Subheading>0 flights</Listbox.Subheading>
        <Listbox.Title>Flights</Listbox.Title>
      </Listbox.Header>
      <Listbox.Empty>
        <EmptyState size="small">
          <EmptyState.Icon>
            <AirplaneIconFilledRounded />
          </EmptyState.Icon>
          <EmptyState.Title as="h3">No flights to show</EmptyState.Title>
          <EmptyState.Description>New flights appear here as soon as they are planned.</EmptyState.Description>
        </EmptyState>
      </Listbox.Empty>
    </Listbox>
  );
}
