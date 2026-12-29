import WeekCard from '../../components/weeks/WeekCard';
import { useUserData } from '../../hooks/useUserData';
import { summarizeTasks } from '../../utils/tasks';
import { QUARTERS, WEEKS_PER_QUARTER, getQuarterWeeks } from '../../utils/calendar';
import { useToday } from '../../hooks/useToday';
import styles from '../planning.module.css';

export default function Weeks() {
  const today = useToday();
  const { data } = useUserData();

  return (
    <div className={styles.page}>
      <header className={styles.page}>
        <h1>الأسابيع</h1>
        <p className={styles.intro}>
          يبدأ الأسبوع الأول في 1 يناير 2027، وكل أسبوع سبعة أيام متتالية. عدد الأسابيع {WEEKS_PER_QUARTER * 4}،
          موزعة على أرباع السنة الأربعة.
        </p>
      </header>

      {QUARTERS.map((quarter) => {
        const weeks = getQuarterWeeks(quarter.id);
        return (
          <section key={quarter.id} className={styles.group} aria-labelledby={`quarter-${quarter.id}-weeks`}>
            <div className={styles.groupHeader}>
              <h2 id={`quarter-${quarter.id}-weeks`}>{quarter.label}</h2>
              <p>
                {quarter.name}، الأسابيع من {weeks[0].number} إلى {weeks[weeks.length - 1].number}
              </p>
            </div>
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
        );
      })}
    </div>
  );
}
