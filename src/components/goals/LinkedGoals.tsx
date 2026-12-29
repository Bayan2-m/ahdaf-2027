import { Link } from 'react-router-dom';
import ProgressBar from '../common/ProgressBar';
import { getGoalProgress, STATUS_LABELS } from '../../utils/goals';
import type { Goal } from '../../types';
import styles from './LinkedGoals.module.css';

export default function LinkedGoals({ goals, emptyText }: { goals: Goal[]; emptyText: string }) {
  if (goals.length === 0) {
    return (
      <p className={styles.muted}>
        {emptyText}{' '}
        <Link to="/goals">أضف هدفاً من صفحة الأهداف</Link>
      </p>
    );
  }
  return (
    <ul className={styles.list}>
      {goals.map((goal) => {
        const progress = getGoalProgress(goal);
        return (
          <li key={goal.id} className={styles.item}>
            <div className={styles.row}>
              <strong>{goal.title}</strong>
              <span className={styles.muted}>{STATUS_LABELS[goal.status]}</span>
            </div>
            <ProgressBar value={progress.percent} label={`تقدم ${goal.title}`} />
            <p className={styles.muted}>
              {goal.steps.length > 0
                ? `${progress.done} من ${progress.total} خطوات`
                : `نسبة الإنجاز ${progress.percent}%`}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
