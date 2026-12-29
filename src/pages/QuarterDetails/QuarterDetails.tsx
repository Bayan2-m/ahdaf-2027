import { ArrowRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState';
import ProgressBar from '../../components/common/ProgressBar';
import StatusBadge from '../../components/common/StatusBadge';
import WeekCard from '../../components/weeks/WeekCard';
import { useToday } from '../../hooks/useToday';
import { useUserData } from '../../hooks/useUserData';
import {
  formatRange,
  getQuarter,
  getQuarterRange,
  getQuarterStatus,
  getQuarterWeeks,
  getWeek,
  parseQuarterId,
} from '../../utils/calendar';
import { getQuarterGoals, summarizeGoals } from '../../utils/progress';
import LinkedGoals from '../../components/goals/LinkedGoals';
import { QuarterReviewForm } from '../../components/reviews/ReviewForms';
import { getQuarterTasks, summarizeTasks } from '../../utils/tasks';
import styles from '../planning.module.css';

export default function QuarterDetails() {
  const { quarterId } = useParams();
  const { data } = useUserData();
  const today = useToday();
  const id = parseQuarterId(quarterId);

  if (id === null) {
    return (
      <EmptyState title="هذا الربع غير موجود" text="الأرباع المتاحة في 2027 هي الأول والثاني والثالث والرابع.">
        <Link className="btn btn--primary" to="/quarters">عرض الأرباع</Link>
      </EmptyState>
    );
  }

  const quarter = getQuarter(id);
  const range = getQuarterRange(id);
  const status = getQuarterStatus(id, today);
  const weeks = getQuarterWeeks(id);
  const goals = summarizeGoals(getQuarterGoals(data.goals, id));
  const completedGoals = getQuarterGoals(data.goals, id).filter((g) => g.status === 'completed');
  const quarterTasksList = getQuarterTasks(data.weeklyTasks, id);
  const quarterTasks = summarizeTasks(quarterTasksList);
  const quarterTaskDone = quarterTasksList.filter((t) => t.done);
  const quarterWeekReviews = data.weeklyReviews.filter((r) => getWeek(r.weekNumber)?.quarter === id).length;

  return (
    <div className={styles.page}>
      <Link to="/quarters" className={styles.back}>
        <ArrowRight size={18} aria-hidden="true" /> الأرباع
      </Link>

      <section className={styles.hero} style={{ boxShadow: `inset 0 4px 0 ${quarter.color}, var(--shadow)` }}>
        <div className={styles.heroTop}>
          <p className={styles.muted}>{quarter.label}</p>
          <StatusBadge status={status} />
        </div>
        <h1>{quarter.name}</h1>
        <p>{quarter.description}</p>
        <p>{quarter.months}</p>
        <p>{formatRange(range.start, range.end)}</p>
      </section>

      <section className={styles.section} aria-labelledby="quarter-progress-heading">
        <h2 id="quarter-progress-heading">تقدم الربع</h2>
        <ProgressBar value={goals.percent} label={`نسبة إنجاز ${quarter.label}`} />
        <p className={styles.muted}>
          {goals.total === 0
            ? 'لم تُضف أهداف لهذا الربع بعد. سيُحسب التقدم تلقائياً عند إضافتها.'
            : `مكتملة ${goals.completed} من ${goals.total}، قيد التنفيذ ${goals.inProgress}، لم تبدأ ${goals.notStarted}.`}
        </p>
      </section>

      <section className={styles.section} aria-labelledby="quarter-weeks-heading">
        <h2 id="quarter-weeks-heading">أسابيع الربع</h2>
        <div className={styles.weeks}>
          {weeks.map((week) => (
            <WeekCard
              key={week.number}
              week={week}
              today={today}
              tasks={summarizeTasks(data.weeklyTasks.filter((t) => t.weekNumber === week.number))}
            />
          ))}
        </div>
      </section>
      <section className={styles.section} aria-labelledby="quarter-goals-heading">
        <h2 id="quarter-goals-heading">أهداف هذا الربع</h2>
        <LinkedGoals
          goals={getQuarterGoals(data.goals, id)}
          emptyText="لا توجد أهداف مرتبطة بهذا الربع بعد."
        />
      </section>
      <section className={styles.section} aria-labelledby="quarter-summary-heading">
        <h2 id="quarter-summary-heading">ملخص الربع</h2>
        <dl className={styles.summary}>
          <div>
            <dt>أهداف مكتملة</dt>
            <dd>{goals.completed} من {goals.total}</dd>
          </div>
          <div>
            <dt>مهام منجزة</dt>
            <dd>{quarterTasks.done} من {quarterTasks.total}</dd>
          </div>
          <div>
            <dt>أسابيع راجعتها</dt>
            <dd>{quarterWeekReviews}</dd>
          </div>
        </dl>
        <h3 className={styles.subheading}>إنجازاتي في هذا الربع</h3>
        {completedGoals.length === 0 && quarterTaskDone.length === 0 ? (
          <p className={styles.muted}>لم تُسجَّل إنجازات بعد. كل خطوة مكتملة تستحق أن تُذكر.</p>
        ) : (
          <ul className={styles.achievements}>
            {completedGoals.map((g) => (
              <li key={g.id}>هدف مكتمل: {g.title}</li>
            ))}
            {quarterTaskDone.map((t) => (
              <li key={t.id}>مهمة منجزة: {t.title}</li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.section} aria-labelledby="quarter-review-heading">
        <h2 id="quarter-review-heading">مراجعة الربع</h2>
        <p className={styles.muted}>تأمل هذا الربع: ما الذي نجح، وما الذي تعلمته، وما الذي تستمر فيه أو تغيّره.</p>
        <QuarterReviewForm key={id} quarter={id} />
      </section>
    </div>
  );
}
