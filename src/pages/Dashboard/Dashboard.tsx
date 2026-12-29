import { CalendarDays, LayoutGrid, Pencil, Target, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Avatar from '../../components/common/Avatar';
import Modal from '../../components/common/Modal';
import ProfileForm from '../../components/profiles/ProfileForm';
import { CurrentWeekCard, GoalsSummaryCard, ReviewsCard, WeekTasksCard, YearProgressCard } from '../../components/dashboard/DashboardCards';
import QuarterCard from '../../components/quarters/QuarterCard';
import { useProfiles } from '../../hooks/useProfiles';
import { useToday } from '../../hooks/useToday';
import { useUserData } from '../../hooks/useUserData';
import { QUARTERS, getYearPhase } from '../../utils/calendar';
import { getWeekTasks } from '../../utils/tasks';
import { formatArabicDate } from '../../utils/date';
import { getQuarterGoals, summarizeGoals } from '../../utils/progress';
import { getGoalProgress } from '../../utils/goals';
import type { ProfileInput } from '../../types';
import styles from './Dashboard.module.css';

const PHRASES = [
  'ليس عليك إنجاز كل شيء اليوم، فقط خذ خطوتك التالية.',
  'كل خطوة صغيرة تقرّبك مما يهمك.',
  'لسنا هنا لننجز كل شيء بسرعة، بل لنقترب كل يوم.',
  'البداية اليوم أفضل من التأجيل إلى الغد.',
  'الاستمرار أهم من الكمال.',
];

function getDailyPhrase(today: Date): string {
  const startOfYear = new Date(today.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((today.getTime() - startOfYear.getTime()) / 86_400_000);
  return PHRASES[dayOfYear % PHRASES.length];
}

export default function Dashboard() {
  const { activeProfile, updateProfile, deleteProfile } = useProfiles();
  const { data } = useUserData();
  const today = useToday();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (!activeProfile) return null;

  const goalsSummary = summarizeGoals(data.goals);
  const phase = getYearPhase(today);
  const currentWeek = phase.kind === 'week' ? phase.week.number : null;
  const currentTasks = currentWeek === null ? [] : getWeekTasks(data.weeklyTasks, currentWeek);
  const lastReview =
    [...data.weeklyReviews].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] ?? null;
  const inProgressGoals = data.goals
    .filter((g) => g.status === 'in_progress')
    .slice(0, 3)
    .map((g) => ({ id: g.id, title: g.title, percent: getGoalProgress(g).percent }));

  const handleUpdate = (input: ProfileInput): string | null => {
    try {
      updateProfile(activeProfile.id, input);
      setEditing(false);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : 'تعذّر حفظ التعديل. حاول مرة أخرى.';
    }
  };

  const handleDelete = () => {
    try {
      deleteProfile(activeProfile.id);
      navigate('/welcome', { replace: true });
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'تعذّر حذف الملف. حاول مرة أخرى.');
    }
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div>
          <p className={styles.date}>
            {formatArabicDate(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <h1>أهلاً بك، {activeProfile.name} 🌱</h1>
          <p className={styles.phrase}>{getDailyPhrase(today)}</p>
        </div>
        <Avatar avatar={activeProfile.avatar} color={activeProfile.color} size="lg" />
      </section>

      <div className={styles.twoColumns}>
        <YearProgressCard today={today} goals={goalsSummary} />
        <CurrentWeekCard today={today} />
      </div>

      <GoalsSummaryCard goals={goalsSummary} habitCount={data.habits.length} inProgress={inProgressGoals} />

      <div className={styles.twoColumns}>
        <WeekTasksCard weekNumber={currentWeek} tasks={currentTasks} />
        <ReviewsCard
          reviewedCount={data.weeklyReviews.length}
          lastReview={lastReview}
          reflectionsCount={data.reflections.length}
          currentWeek={currentWeek}
        />
      </div>

      <section aria-labelledby="quarters-heading">
        <div className={styles.sectionTitle}>
          <h2 id="quarters-heading">الأرباع الأربعة</h2>
          <Link to="/quarters">عرض التفاصيل</Link>
        </div>
        <div className={styles.quarters} style={{ marginTop: 16 }}>
          {QUARTERS.map((quarter) => (
            <QuarterCard
              key={quarter.id}
              quarter={quarter}
              today={today}
              goals={summarizeGoals(getQuarterGoals(data.goals, quarter.id))}
            />
          ))}
        </div>
      </section>

      <section aria-label="اختصارات التنقل" className={styles.shortcuts}>
        <Link to="/quarters" className={styles.shortcut}>
          <LayoutGrid size={22} aria-hidden="true" />
          <strong>الأرباع</strong>
          <small>تابع كل ربع وتقدمه</small>
        </Link>
        <Link to="/weeks" className={styles.shortcut}>
          <CalendarDays size={22} aria-hidden="true" />
          <strong>الأسابيع</strong>
          <small>افتح أي أسبوع من السنة</small>
        </Link>
        <Link to="/goals" className={styles.shortcut}>
          <Target size={22} aria-hidden="true" />
          <strong>أهدافي</strong>
          <small>أضف أهدافك وقسّمها إلى خطوات</small>
        </Link>
      </section>

      <section className={styles.profile} aria-labelledby="profile-heading">
        <h2 id="profile-heading">ملفي الشخصي</h2>
        <p>بياناتك هنا خاصة بهذا الملف وحده على هذا المتصفح.</p>
        <div className={styles.actions}>
          <button type="button" className="btn btn--ghost" onClick={() => setEditing(true)}>
            <Pencil size={18} aria-hidden="true" />
            تعديل الملف
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/welcome')}>
            <Users size={18} aria-hidden="true" />
            تبديل الملف
          </button>
          <button
            type="button"
            className={`btn btn--ghost ${styles.danger}`}
            onClick={() => {
              setDeleteError(null);
              setConfirmingDelete(true);
            }}
          >
            <Trash2 size={18} aria-hidden="true" />
            حذف الملف
          </button>
        </div>
      </section>

      {editing && (
        <Modal title="تعديل الملف" onClose={() => setEditing(false)}>
          <ProfileForm
            initial={activeProfile}
            submitLabel="حفظ التعديل"
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
          />
        </Modal>
      )}

      {confirmingDelete && (
        <Modal title="حذف الملف نهائياً؟" onClose={() => setConfirmingDelete(false)}>
          <div className={styles.confirm}>
            <p>
              سيُحذف ملف «{activeProfile.name}» مع كل ما يرتبط به من أهداف وعادات ومراجعات على هذا المتصفح.
              لا يمكن التراجع عن هذا الإجراء.
            </p>
            {deleteError && (
              <p role="alert" className={styles.alert}>
                {deleteError}
              </p>
            )}
            <div className={styles.actions}>
              <button type="button" className="btn btn--danger" onClick={handleDelete}>
                حذف نهائي
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => setConfirmingDelete(false)}>
                إلغاء
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
