import { Alert, Button, Card } from '@takeoff-ui/react-spar';
import styles from './FlightProgressHeader.module.css';

export function FlightProgressHeaderError() {
  return (
    <Card className={styles.card}>
      <Card.Body>
        <Alert variant="danger" appearance="outlined" role="alert">
          <Alert.Content>
            <Alert.Title level={2}>Couldn’t load TK1871</Alert.Title>
            <Alert.Description>The flight data service did not respond. Check your connection and try again.</Alert.Description>
          </Alert.Content>
          <Alert.Actions>
            <Button size="small" variant="danger" appearance="outlined">
              Retry
            </Button>
          </Alert.Actions>
        </Alert>
      </Card.Body>
    </Card>
  );
}
