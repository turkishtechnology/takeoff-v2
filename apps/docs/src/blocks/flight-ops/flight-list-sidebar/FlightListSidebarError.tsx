import { Alert, Button, Listbox } from '@takeoff-ui/react-spar';
import styles from './FlightListSidebar.module.css';

export function FlightListSidebarError() {
  return (
    <Listbox className={styles.list}>
      <Listbox.Header>
        <Listbox.Title>Flights</Listbox.Title>
      </Listbox.Header>
      <div className={styles.body}>
        <Alert variant="danger" appearance="outlined" role="alert">
          <Alert.Content>
            <Alert.Title level={3}>Couldn’t load the flights</Alert.Title>
            <Alert.Description>The flight data service did not respond. Check your connection and try again.</Alert.Description>
          </Alert.Content>
          <Alert.Actions>
            <Button size="small" variant="danger" appearance="outlined">
              Retry
            </Button>
          </Alert.Actions>
        </Alert>
      </div>
    </Listbox>
  );
}
