import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import { getQuarter, getWeekStatus, formatRange, type WeekInfo } from '../../utils/calendar';
import type { TaskSummary } from '../../utils/tasks';
import styles from './WeekCard.module.css';

interface WeekCardProps {
  week: WeekInfo;
  today: Date;
  tasks?: TaskSummary;
}

export default function WeekCard({ week, today, tasks }: WeekCardProps) {
  const status = getWeekStatus(week, today);
  const quarter = getQuarter(week.quarter);
  return (
    <Link
      to={`/weeks/${week.number}`}
      className={styles.card}
      style={{ '--quarter-color': quarter.color } as CSSProperties}
      aria-current={status === 'current' ? 'date' : undefined}
    >
      <span className={styles.top}>
        <span className={styles.number}>الأسبوع {week.number}</span>
        <StatusBadge status={status} />
      </span>
      <span className={styles.range}>{formatRange(week.start, week.end)}</span>
      {tasks && tasks.total > 0 && (
        <span className={styles.range}>
          مهام {tasks.done} من {tasks.total}، إنجاز {tasks.percent}%
        </span>
      )}
    </Link>
  );
}
