import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProgressBar from '../common/ProgressBar';
import { summarizeTasks } from '../../utils/tasks';
import type { WeeklyReview, WeeklyTask } from '../../types';
import type { GoalSummary } from '../../utils/progress';
import {
  TOTAL_WEEKS,
  WEEKS,
  diffDays,
  formatRange,
  getQuarter,
  getWeeksPassed,
  getYearPhase,
} from '../../utils/calendar';
import { formatArabicDate, pluralDaysAr } from '../../utils/date';
import styles from './DashboardCards.module.css';

export function YearProgressCard({ today, goals }: { today: Date; goals: GoalSummary }) {
  const weeksPassed = getWeeksPassed(today);
  const timePercent = Math.round((weeksPassed / TOTAL_WEEKS) * 100);

  return (
    <section className={styles.card} aria-labelledby="year-progress-heading">
      <h2 id="year-progress-heading">تقدم السنة</h2>

      <div className={styles.metric}>
        <span>الأهداف المكتملة</span>
        <strong>{goals.percent}%</strong>
      </div>
      <ProgressBar value={goals.percent} label="نسبة إنجاز الأهداف" />

      <div className={styles.metric}>
        <span>الأسابيع المنقضية</span>
        <strong>
          {weeksPassed} من {TOTAL_WEEKS}
        </strong>
      </div>
      <ProgressBar value={timePercent} label="نسبة انقضاء أسابيع السنة" />
    </section>
  );
}

export interface InProgressItem {
  id: string;
  title: string;
  percent: number;
}

export function GoalsSummaryCard({
  goals,
  habitCount,
  inProgress,
}: {
  goals: GoalSummary;
  habitCount: number;
  inProgress: InProgressItem[];
}) {
  return (
    <section className={styles.card} aria-labelledby="goals-summary-heading">
      <div className={styles.headerRow}>
        <h2 id="goals-summary-heading">ملخص الأهداف</h2>
        <Link to="/goals">إدارة الأهداف</Link>
      </div>
      {goals.total === 0 ? (
        <p className={styles.muted}>لم تضف أهدافاً بعد. ستظهر هنا أهدافك وحالتها عند إضافتها.</p>
      ) : (
        <dl className={styles.stats}>
          <div>
            <dt>الإجمالي</dt>
            <dd>{goals.total}</dd>
          </div>
          <div>
            <dt>مكتملة</dt>
            <dd>{goals.completed}</dd>
          </div>
          <div>
            <dt>قيد التنفيذ</dt>
            <dd>{goals.inProgress}</dd>
          </div>
          <div>
            <dt>لم تبدأ</dt>
            <dd>{goals.notStarted}</dd>
          </div>
        </dl>
      )}
      {inProgress.length > 0 && (
        <div className={styles.inProgress}>
          <h3>قيد التنفيذ الآن</h3>
          <ul>
            {inProgress.map((item) => (
              <li key={item.id}>
                <span>{item.title}</span>
                <strong>{item.percent}%</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
      {habitCount > 0 && <p className={styles.muted}>عدد العادات: {habitCount}</p>}
    </section>
  );
}

export function CurrentWeekCard({ today }: { today: Date }) {
  const phase = getYearPhase(today);

  if (phase.kind === 'before') {
    return (
      <section className={styles.card} aria-labelledby="current-week-heading">
        <h2 id="current-week-heading">الأسبوع الحالي</h2>
        <p>لم تبدأ السنة بعد. تبدأ أسابيع 2027 بعد {pluralDaysAr(phase.daysUntilStart)}.</p>
        <p className={styles.muted}>أول أسبوع: {formatRange(WEEKS[0].start, WEEKS[0].end)}</p>
      </section>
    );
  }

  if (phase.kind === 'reflection') {
    return (
      <section className={styles.card} aria-labelledby="current-week-heading">
        <h2 id="current-week-heading">الأسبوع الحالي</h2>
        <p>انتهت أسابيع 2027. الوقت الآن للمراجعة وتجميع ما أنجزته.</p>
        <p className={styles.muted}>
          آخر أسبوع انتهى في {formatArabicDate(WEEKS[TOTAL_WEEKS - 1].end, { day: 'numeric', month: 'long' })}
        </p>
      </section>
    );
  }

  const { week } = phase;
  const quarter = getQuarter(week.quarter);
  const daysLeft = diffDays(today, week.end) + 1;

  return (
    <section className={styles.card} aria-labelledby="current-week-heading">
      <h2 id="current-week-heading">
        الأسبوع {week.number} من {TOTAL_WEEKS}
      </h2>
      <p>{formatRange(week.start, week.end)}</p>
      <p className={styles.muted}>
        {quarter.label}: {quarter.name}
      </p>
      <p className={styles.muted}>يتبقى من هذا الأسبوع {pluralDaysAr(daysLeft)}، بما في ذلك اليوم.</p>
      <Link className={`btn btn--ghost ${styles.link}`} to={`/weeks/${week.number}`}>
        فتح الأسبوع <ArrowLeft size={18} aria-hidden="true" />
      </Link>
    </section>
  );
}

export function WeekTasksCard({ weekNumber, tasks }: { weekNumber: number | null; tasks: WeeklyTask[] }) {
  if (weekNumber === null) {
    return (
      <section className={styles.card} aria-labelledby="dash-tasks-heading">
        <h2 id="dash-tasks-heading">مهام الأسبوع</h2>
        <p className={styles.muted}>تظهر مهام كل أسبوع هنا أثناء أسابيع 2027.</p>
      </section>
    );
  }
  const summary = summarizeTasks(tasks);
  const pending = tasks.filter((t) => !t.done).slice(0, 3);
  return (
    <section className={styles.card} aria-labelledby="dash-tasks-heading">
      <h2 id="dash-tasks-heading">مهام الأسبوع {weekNumber}</h2>
      {summary.total === 0 ? (
        <p className={styles.muted}>لا توجد مهام لهذا الأسبوع بعد.</p>
      ) : (
        <>
          <ProgressBar value={summary.percent} label={`نسبة إنجاز مهام الأسبوع ${weekNumber}`} />
          <p className={styles.muted}>
            أنجزت {summary.done} من {summary.total} مهام، ونسبة الإنجاز {summary.percent}%
          </p>
          {pending.length > 0 && (
            <ul className={styles.pending} aria-label="المهام المتبقية">
              {pending.map((t) => (
                <li key={t.id}>
                  <span>{t.title}</span>
                  {t.dueDate && <small>{formatArabicDate(t.dueDate, { day: 'numeric', month: 'long' })}</small>}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <Link className={`btn btn--ghost ${styles.link}`} to={`/weeks/${weekNumber}`}>
        إدارة مهام الأسبوع
      </Link>
    </section>
  );
}

export function ReviewsCard({
  reviewedCount,
  lastReview,
  reflectionsCount,
  currentWeek,
}: {
  reviewedCount: number;
  lastReview: WeeklyReview | null;
  reflectionsCount: number;
  currentWeek: number | null;
}) {
  return (
    <section className={styles.card} aria-labelledby="dash-reviews-heading">
      <h2 id="dash-reviews-heading">المراجعات والتأمل</h2>
      <dl className={styles.stats}>
        <div>
          <dt>أسابيع راجعتها</dt>
          <dd>{reviewedCount}</dd>
        </div>
        <div>
          <dt>إدخالات التأمل</dt>
          <dd>{reflectionsCount}</dd>
        </div>
      </dl>
      {lastReview ? (
        <p className={styles.muted}>آخر مراجعة أسبوعية كانت للأسبوع {lastReview.weekNumber}.</p>
      ) : (
        <p className={styles.muted}>لم تراجع أي أسبوع بعد.</p>
      )}
      <div className={styles.linkRow}>
        {currentWeek !== null && (
          <Link className="btn btn--ghost" to={`/weeks/${currentWeek}`}>
            راجع أسبوعك
          </Link>
        )}
        <Link className="btn btn--ghost" to="/reflection">
          وقفة مع نفسي
        </Link>
      </div>
    </section>
  );
}
