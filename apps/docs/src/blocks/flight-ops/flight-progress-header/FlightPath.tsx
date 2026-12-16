import type { ReactNode } from 'react';
import { AirplaneIconFilledRounded } from '@takeoff-icons/react/airplane';
import styles from './FlightProgressHeader.module.css';

// Taxi out, climb, cruise, descent, taxi in.
const PROFILE = 'M12 84H131Q145 84 155 74L208 22Q218 12 232 12H371Q385 12 394.5 22.3L441.5 73.7Q451 84 465 84H588';

interface FlightPathProps {
  /** How far along the path the aircraft is, from 0 to 1. */
  progress: number;
  /** Colour of the travelled part. */
  status: 'success' | 'warning' | 'danger';
  /** What a screen reader announces, e.g. "En route, 52%". */
  label: string;
  children?: ReactNode;
}

export function FlightPath({ progress, status, label, children }: FlightPathProps) {
  return (
    <div className={styles.path}>
      <svg
        className={styles.drawing}
        viewBox="0 0 600 96"
        role="progressbar"
        aria-label="Flight progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-valuetext={label}
      >
        <path className={styles.route} d={PROFILE} />
        <path className={styles.travelled} data-status={status} d={PROFILE} pathLength={1} strokeDasharray={`${progress} 1`} />
        <circle className={styles.airportDot} cx={6} cy={84} r={3} />
        <circle className={styles.airportDot} cx={594} cy={84} r={3} />
        <g className={styles.plane} style={{ offsetPath: `path("${PROFILE}")`, offsetDistance: `${progress * 100}%` }}>
          <AirplaneIconFilledRounded x={-9} y={-9} width={18} height={18} aria-hidden="true" />
        </g>
      </svg>
      <div className={styles.durations}>{children}</div>
    </div>
  );
}
