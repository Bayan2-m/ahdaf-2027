import { ArrowRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import LinkedGoals from '../../components/goals/LinkedGoals';
import WeekTasks from '../../components/tasks/WeekTasks';
import { WeeklyReviewForm } from '../../components/reviews/ReviewForms';
import { useUserData } from '../../hooks/useUserData';
import { getWeekGoals } from '../../utils/progress';
import { useToday } from '../../hooks/useToday';
import {
  TOTAL_WEEKS,
  addDays,
  formatRange,
  getQuarter,
  getWeek,
  getWeekStatus,
  startOfDay,
} from '../../utils/calendar';
import { formatArabicDate } from '../../utils/date';
import styles from '../planning.module.css';

export default function WeekDetails() {
  const { weekNumber } = useParams();
  const today = useToday();
  const { data } = useUserData();
  const week = getWeek(Number(weekNumber));

  if (!week) {
    return (
      <EmptyState title="هذا الأسبوع غير موجود" text={`أسابيع 2027 من 1 إلى ${TOTAL_WEEKS}.`}>
        <Link className="btn btn--primary" to="/weeks">عرض الأسابيع</Link>
      </EmptyState>
    );
  }

  const quarter = getQuarter(week.quarter);
  const status = getWeekStatus(week, today);
  const prev = getWeek(week.number - 1);
  const next = getWeek(week.number + 1);
  const todayKey = startOfDay(today).getTime();
  const days = Array.from({ length: 7 }, (_, i) => addDays(week.start, i));

  return (
    <div className={styles.page}>
      <Link to="/weeks" className={styles.back}>
        <ArrowRight size={18} aria-hidden="true" /> الأسابيع
      </Link>

      <section className={styles.hero} style={{ boxShadow: `inset 0 4px 0 ${quarter.color}, var(--shadow)` }}>
        <div className={styles.heroTop}>
          <p className={styles.muted}>
            <Link to={`/quarters/${quarter.id}`}>{quarter.label}: {quarter.name}</Link>
          </p>
          <StatusBadge status={status} />
        </div>
        <h1>الأسبوع {week.number} من {TOTAL_WEEKS}</h1>
        <p>{formatRange(week.start, week.end)}</p>
      </section>

      <section className={styles.section} aria-labelledby="week-days-heading">
        <h2 id="week-days-heading">أيام الأسبوع</h2>
        <ol className={styles.days}>
          {days.map((day) => {
            const isToday = startOfDay(day).getTime() === todayKey;
            return (
              <li
                key={day.getTime()}
                className={styles.day}
                aria-current={isToday ? 'date' : undefined}
              >
                <span>{formatArabicDate(day, { weekday: 'long' })}</span>
                <span>{formatArabicDate(day, { day: 'numeric', month: 'long' })}</span>
              </li>
            );
          })}
        </ol>
      </section>

      <WeekTasks weekNumber={week.number} />

      <section className={styles.section} aria-labelledby="week-review-heading">
        <h2 id="week-review-heading">مراجعة الأسبوع</h2>
        <p className={styles.muted}>راجع أسبوعك بهدوء: ما الذي نجح، وما الذي يحتاج إلى تحسين.</p>
        <WeeklyReviewForm key={week.number} weekNumber={week.number} />
      </section>

      <section className={styles.section} aria-labelledby="week-goals-heading">
        <h2 id="week-goals-heading">أهداف هذا الأسبوع</h2>
        <LinkedGoals
          goals={getWeekGoals(data.goals, week.number)}
          emptyText="لا توجد أهداف مرتبطة بهذا الأسبوع بعد."
        />
      </section>

      <nav className={styles.nav} aria-label="التنقل بين الأسابيع">
        {next ? (
          <Link className="btn btn--ghost" to={`/weeks/${next.number}`}>
            الأسبوع {next.number}
          </Link>
        ) : (
          <span className={`btn btn--ghost ${styles.disabled}`} aria-disabled="true">
            لا يوجد أسبوع تالٍ
          </span>
        )}
        {prev ? (
          <Link className="btn btn--ghost" to={`/weeks/${prev.number}`}>
            الأسبوع {prev.number}
          </Link>
        ) : (
          <span className={`btn btn--ghost ${styles.disabled}`} aria-disabled="true">
            لا يوجد أسبوع سابق
          </span>
        )}
      </nav>
    </div>
  );
}
