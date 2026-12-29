import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import ProgressBar from '../common/ProgressBar';
import StatusBadge from '../common/StatusBadge';
import {
  getQuarterRange,
  getQuarterStatus,
  getQuarterWeeks,
  formatRange,
  type QuarterInfo,
} from '../../utils/calendar';
import type { GoalSummary } from '../../utils/progress';
import styles from './QuarterCard.module.css';

interface QuarterCardProps {
  quarter: QuarterInfo;
  today: Date;
  goals: GoalSummary;
}

export default function QuarterCard({ quarter, today, goals }: QuarterCardProps) {
  const weeks = getQuarterWeeks(quarter.id);
  const range = getQuarterRange(quarter.id);
  const status = getQuarterStatus(quarter.id, today);
  const firstWeek = weeks[0].number;
  const lastWeek = weeks[weeks.length - 1].number;

  return (
    <article className={styles.card} style={{ '--quarter-color': quarter.color } as CSSProperties}>
      <header className={styles.header}>
        <div>
          <p className={styles.label}>{quarter.label}</p>
          <h3>{quarter.name}</h3>
        </div>
        <StatusBadge status={status} />
      </header>
      <p className={styles.meta}>{quarter.months}</p>
      <p className={styles.meta}>{formatRange(range.start, range.end)}</p>
      <p className={styles.meta}>
        الأسابيع من {firstWeek} إلى {lastWeek}
      </p>
      <div className={styles.progress}>
        <ProgressBar value={goals.percent} label={`نسبة إنجاز ${quarter.label}`} />
        <p className={styles.meta}>
          {goals.total === 0
            ? 'لم تُضف أهداف لهذا الربع بعد.'
            : `مكتملة ${goals.completed} من ${goals.total}، ونسبة الإنجاز ${goals.percent}%`}
        </p>
      </div>
      <Link className={`btn btn--ghost ${styles.action}`} to={`/quarters/${quarter.id}`}>
        دخول الربع
      </Link>
    </article>
  );
}
