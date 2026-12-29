import { QUARTERS } from '../../utils/calendar';
import QuarterCard from '../../components/quarters/QuarterCard';
import { useUserData } from '../../hooks/useUserData';
import { useToday } from '../../hooks/useToday';
import { getQuarterGoals, summarizeGoals } from '../../utils/progress';
import styles from '../planning.module.css';

export default function Quarters() {
  const { data } = useUserData();
  const today = useToday();

  return (
    <div className={styles.page}>
      <header className={styles.page}>
        <h1>الأرباع الأربعة</h1>
        <p className={styles.intro}>
          تنقسم السنة إلى أربعة أرباع، وكل ربع يضم اثني عشر أسبوعاً متتالية.
        </p>
      </header>
      <div className={styles.grid}>
        {QUARTERS.map((quarter) => (
          <QuarterCard
            key={quarter.id}
            quarter={quarter}
            today={today}
            goals={summarizeGoals(getQuarterGoals(data.goals, quarter.id))}
          />
        ))}
      </div>
    </div>
  );
}
