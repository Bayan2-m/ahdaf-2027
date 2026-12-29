import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { useUserData } from '../../hooks/useUserData';
import { saveQuarterReview, saveWeeklyReview, type ReflectionInput } from '../../services/reviews';
import { formatArabicDate } from '../../utils/date';
import { errorMessage } from '../../utils/errors';
import type { QuarterId, Reflection } from '../../types';
import styles from './ReviewForms.module.css';

const LIMIT = 1000;

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <textarea id={id} value={value} maxLength={LIMIT + 50} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function FormFooter({ updatedAt, error, saved, children }: { updatedAt: string | null; error: string | null; saved: boolean; children: ReactNode }) {
  return (
    <>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <div className={styles.footer}>
        <span role="status" className={saved ? styles.saved : styles.muted}>
          {saved
            ? 'تم حفظ المراجعة.'
            : updatedAt
              ? `آخر حفظ: ${formatArabicDate(updatedAt, { day: 'numeric', month: 'long', year: 'numeric' })}`
              : 'لم تُحفظ بعد.'}
        </span>
        <div className={styles.actions}>{children}</div>
      </div>
    </>
  );
}

export function WeeklyReviewForm({ weekNumber }: { weekNumber: number }) {
  const { data, updateData } = useUserData();
  const existing = data.weeklyReviews.find((r) => r.weekNumber === weekNumber) ?? null;
  const [achievements, setAchievements] = useState(existing?.achievements ?? '');
  const [missed, setMissed] = useState(existing?.missed ?? '');
  const [challenges, setChallenges] = useState(existing?.challenges ?? '');
  const [lessons, setLessons] = useState(existing?.lessons ?? '');
  const [nextImprove, setNextImprove] = useState(existing?.nextImprove ?? '');
  const [rating, setRating] = useState<number | null>(existing?.rating ?? null);
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const stamp = new Date().toISOString();
      updateData((d) =>
        saveWeeklyReview(d, weekNumber, { achievements, missed, challenges, lessons, nextImprove, rating, notes }, stamp),
      );
      setError(null);
      setSaved(true);
    } catch (err) {
      setSaved(false);
      setError(errorMessage(err));
    }
  };

  const change = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setSaved(false);
  };

  return (
    <form className={styles.form} onSubmit={handleSave} noValidate>
      <TextField label="ما أبرز إنجازاتي هذا الأسبوع؟" value={achievements} onChange={change(setAchievements)} />
      <TextField label="ما الذي لم أنجح في إنجازه؟" value={missed} onChange={change(setMissed)} />
      <TextField label="ما الصعوبات التي واجهتني؟" value={challenges} onChange={change(setChallenges)} />
      <TextField label="ماذا تعلمت؟" value={lessons} onChange={change(setLessons)} />
      <TextField label="ما الذي أريد تحسينه الأسبوع القادم؟" value={nextImprove} onChange={change(setNextImprove)} />

      <div className={styles.field}>
        <span>كيف أقيّم أسبوعي؟ (من 1 إلى 5)</span>
        <div className={styles.rating} role="group" aria-label="تقييم الأسبوع">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={rating === n}
              aria-label={`تقييم ${n} من 5`}
              onClick={() => {
                setRating(rating === n ? null : n);
                setSaved(false);
              }}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <TextField label="ملاحظات حرة" value={notes} onChange={change(setNotes)} />

      <FormFooter updatedAt={existing?.updatedAt ?? null} error={error} saved={saved}>
        <button type="submit" className="btn btn--primary">
          {existing ? 'حفظ التعديلات' : 'حفظ المراجعة'}
        </button>
      </FormFooter>
    </form>
  );
}

export function QuarterReviewForm({ quarter }: { quarter: QuarterId }) {
  const { data, updateData } = useUserData();
  const existing = data.quarterReviews.find((r) => r.quarter === quarter) ?? null;
  const [successes, setSuccesses] = useState(existing?.successes ?? '');
  const [challenges, setChallenges] = useState(existing?.challenges ?? '');
  const [lessons, setLessons] = useState(existing?.lessons ?? '');
  const [keepDoing, setKeepDoing] = useState(existing?.keepDoing ?? '');
  const [changeNext, setChangeNext] = useState(existing?.changeNext ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const stamp = new Date().toISOString();
      updateData((d) =>
        saveQuarterReview(d, quarter, { successes, challenges, lessons, keepDoing, changeNext, notes }, stamp),
      );
      setError(null);
      setSaved(true);
    } catch (err) {
      setSaved(false);
      setError(errorMessage(err));
    }
  };

  const change = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setSaved(false);
  };

  return (
    <form className={styles.form} onSubmit={handleSave} noValidate>
      <TextField label="ما النجاحات التي حققتها في هذا الربع؟" value={successes} onChange={change(setSuccesses)} />
      <TextField label="ما التحديات التي واجهتها؟" value={challenges} onChange={change(setChallenges)} />
      <TextField label="ما أهم الدروس المستفادة؟" value={lessons} onChange={change(setLessons)} />
      <TextField label="ما الذي يجب أن أستمر فيه في الربع القادم؟" value={keepDoing} onChange={change(setKeepDoing)} />
      <TextField label="ما الذي يجب أن أغيّره في الربع القادم؟" value={changeNext} onChange={change(setChangeNext)} />
      <TextField label="ملاحظات حرة" value={notes} onChange={change(setNotes)} />

      <FormFooter updatedAt={existing?.updatedAt ?? null} error={error} saved={saved}>
        <button type="submit" className="btn btn--primary">
          {existing ? 'حفظ التعديلات' : 'حفظ مراجعة الربع'}
        </button>
      </FormFooter>
    </form>
  );
}

interface ReflectionFormProps {
  initial?: Reflection;
  onSubmit: (input: ReflectionInput) => string | null;
  onCancel?: () => void;
}

export function ReflectionForm({ initial, onSubmit, onCancel }: ReflectionFormProps) {
  const [feelings, setFeelings] = useState(initial?.feelings ?? '');
  const [gratitude, setGratitude] = useState(initial?.gratitude ?? '');
  const [improve, setImprove] = useState(initial?.improve ?? '');
  const [message, setMessage] = useState(initial?.message ?? '');
  const [freeText, setFreeText] = useState(initial?.freeText ?? '');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(onSubmit({ feelings, gratitude, improve, message, freeText }));
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <TextField label="كيف أشعر تجاه رحلتي؟" value={feelings} onChange={setFeelings} />
      <TextField label="ما الأمور التي أشعر بالامتنان لها؟" value={gratitude} onChange={setGratitude} />
      <TextField label="ما العادات أو الأمور التي أريد تحسينها؟" value={improve} onChange={setImprove} />
      <TextField label="ما الرسالة التي أريد تذكير نفسي بها؟" value={message} onChange={setMessage} />
      <TextField label="مساحة حرة" value={freeText} onChange={setFreeText} />
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <div className={styles.actions}>
        {onCancel && (
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            إلغاء
          </button>
        )}
        <button type="submit" className="btn btn--primary">
          {initial ? 'حفظ التعديل' : 'حفظ الإدخال'}
        </button>
      </div>
    </form>
  );
}
