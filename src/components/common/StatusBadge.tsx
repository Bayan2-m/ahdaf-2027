import type { TimeStatus } from '../../utils/calendar';
import styles from './StatusBadge.module.css';

const LABELS: Record<TimeStatus, string> = {
  upcoming: 'لم يبدأ',
  current: 'جارٍ الآن',
  past: 'انتهى',
};

export default function StatusBadge({ status }: { status: TimeStatus }) {
  return <span className={`${styles.badge} ${styles[status]}`}>{LABELS[status]}</span>;
}
