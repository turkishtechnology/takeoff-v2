import { Alert, Button, Card } from '@takeoff-ui/react-spar';
import styles from './TurnaroundPanel.module.css';

export function TurnaroundPanelError() {
  return (
    <Card className={styles.card}>
      <Card.Body>
        <Alert variant="danger" appearance="outlined" role="alert">
          <Alert.Content>
            <Alert.Title level={2}>Couldn’t load the turnaround of ZZ204</Alert.Title>
            <Alert.Description>The ground operations service did not respond. Check your connection and try again.</Alert.Description>
          </Alert.Content>
          <Alert.Actions>
            <Button variant="danger" appearance="outlined">
              Retry
            </Button>
          </Alert.Actions>
        </Alert>
      </Card.Body>
    </Card>
  );
}
