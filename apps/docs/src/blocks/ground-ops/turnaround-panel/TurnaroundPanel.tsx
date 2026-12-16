import { Alert, Badge, Card, Description, Sign, Table, type TableColumnDef } from '@takeoff-ui/react-spar';
import { AirplaneIconFilledRounded } from '@takeoff-icons/react/airplane';
import styles from './TurnaroundPanel.module.css';

interface Task {
  name: string;
  planned: { start: string; end: string };
  /** Times that have not happened yet are estimates. */
  actual: { start: string; end: string };
  /** `waiting` means another task has to finish first. */
  status: 'planned' | 'waiting' | 'running' | 'done';
  lateMin: number;
}

// Made-up sample data. Replace it with your own turnaround; times are already formatted, in UTC.
const turnaround = {
  flight: 'ZZ204',
  registration: 'XX-ABC',
  gate: 'C4',
  scheduled: '09:10',
  estimated: '09:45',
  delayMin: 35,
  reason: 'Fuelling started 35 minutes late. Boarding waits until it is finished.',
  updated: '09:05',
};

const tasks: Task[] = [
  { name: 'Deboarding', planned: { start: '08:10', end: '08:20' }, actual: { start: '08:12', end: '08:22' }, status: 'done', lateMin: 2 },
  { name: 'Cleaning', planned: { start: '08:20', end: '08:35' }, actual: { start: '08:22', end: '08:38' }, status: 'done', lateMin: 3 },
  { name: 'Catering', planned: { start: '08:20', end: '08:40' }, actual: { start: '08:24', end: '08:43' }, status: 'done', lateMin: 3 },
  { name: 'Fuelling', planned: { start: '08:25', end: '08:45' }, actual: { start: '09:00', end: '09:20' }, status: 'running', lateMin: 35 },
  { name: 'Boarding', planned: { start: '08:45', end: '09:05' }, actual: { start: '09:20', end: '09:40' }, status: 'waiting', lateMin: 35 },
];

// Departure: on time below 15 minutes, amber from 15, red from 60. Adjust to your operation.
function delayStatus(minutes: number) {
  if (minutes >= 60) return 'danger';
  if (minutes >= 15) return 'warning';
  return 'success';
}

// A task counts as late from 5 minutes, because a short delay already uses up the turnaround.
function TaskBadge({ task }: { task: Task }) {
  if (task.status === 'waiting') {
    return (
      <Badge variant="neutral" appearance="outlined">
        Waiting
      </Badge>
    );
  }
  if (task.lateMin >= 5) {
    return (
      <Badge variant={task.lateMin >= 60 ? 'danger' : 'warning'} appearance="filledLight">
        Late +{task.lateMin}
      </Badge>
    );
  }
  if (task.status === 'done') {
    return (
      <Badge variant="success" appearance="filledLight">
        Done
      </Badge>
    );
  }
  if (task.status === 'running') {
    return (
      <Badge variant="info" appearance="filledLight">
        In progress
      </Badge>
    );
  }
  return (
    <Badge variant="neutral" appearance="outlined">
      Not started
    </Badge>
  );
}

function ActualTime({ task }: { task: Task }) {
  const { start, end } = task.actual;
  if (task.status === 'done') {
    return (
      <span className={styles.time} dir="ltr">
        {start}–{end}
      </span>
    );
  }
  if (task.status === 'running') {
    return (
      <span className={styles.time} dir="ltr">
        {start}–<wbr />
        <span className={styles.estimate}>est. {end}</span>
      </span>
    );
  }
  return (
    <span className={styles.muted} dir="ltr">
      <span className={styles.estimate}>est. {start}</span>–{end}
    </span>
  );
}

const columns: TableColumnDef<Task>[] = [
  {
    id: 'task',
    header: 'Task',
    cell: ({ row }) => (
      <div className={styles.task}>
        <span className={styles.name}>{row.original.name}</span>
        <TaskBadge task={row.original} />
      </div>
    ),
  },
  {
    id: 'planned',
    header: 'Planned',
    cell: ({ row }) => (
      <span className={styles.muted} dir="ltr">
        {row.original.planned.start}–{row.original.planned.end}
      </span>
    ),
  },
  { id: 'actual', header: 'Actual', cell: ({ row }) => <ActualTime task={row.original} /> },
];

export function TurnaroundPanel() {
  const departure = delayStatus(turnaround.delayMin);

  return (
    <Card className={styles.card}>
      <Card.Header headerType="light">
        <div className={styles.header}>
          <Sign variant="neutral" appearance="outlinedLight" size="small">
            <AirplaneIconFilledRounded />
          </Sign>
          <Card.Title level={2}>Turnaround {turnaround.flight}</Card.Title>
          <span className={styles.updated}>Updated {turnaround.updated} · All times UTC</span>
        </div>
      </Card.Header>

      <Card.Body>
        <div className={styles.body}>
          <Alert variant={departure} appearance="filledLight">
            <Alert.Content>
              <Alert.Title level={3}>
                <span className={styles.headline}>
                  {departure === 'success'
                    ? `${turnaround.flight} leaves on time at ${turnaround.estimated}`
                    : `${turnaround.flight} leaves at ${turnaround.estimated}, ${turnaround.delayMin} minutes late`}
                </span>
              </Alert.Title>
              <Alert.Description>{turnaround.reason}</Alert.Description>
            </Alert.Content>
          </Alert>

          <Description columns={4} aria-label="Departure details">
            <Description.Item>
              <Description.Label>STD</Description.Label>
              <Description.Value>{turnaround.scheduled}</Description.Value>
            </Description.Item>
            <Description.Item>
              <Description.Label>ETD</Description.Label>
              <Description.Value>
                {turnaround.estimated}{' '}
                <Badge variant={departure} appearance="filledLight">
                  {departure === 'success' ? 'On time' : `DLY +${turnaround.delayMin}`}
                </Badge>
              </Description.Value>
            </Description.Item>
            <Description.Item>
              <Description.Label>Gate</Description.Label>
              <Description.Value>{turnaround.gate}</Description.Value>
            </Description.Item>
            <Description.Item>
              <Description.Label>REG</Description.Label>
              <Description.Value>{turnaround.registration}</Description.Value>
            </Description.Item>
          </Description>

          <Table data={tasks} columns={columns} getRowId={task => task.name} size="small" slotProps={{ table: { 'aria-label': 'Turnaround tasks' } }} />
        </div>
      </Card.Body>
    </Card>
  );
}
