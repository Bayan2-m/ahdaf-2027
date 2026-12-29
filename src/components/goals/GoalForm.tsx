import { useState, type FormEvent } from 'react';
import { getQuarterWeeks, getWeek, formatRange, QUARTERS } from '../../utils/calendar';
import { GROUP_LABELS, PRIORITY_OPTIONS } from '../../utils/goals';
import { LIMITS, type GoalInput } from '../../services/goals';
import type { CategoryDef, CategoryGroup, Goal, GoalPriority, QuarterId } from '../../types';
import styles from './GoalForm.module.css';

interface GoalFormProps {
  initial?: Goal;
  categories: CategoryDef[];
  onSubmit: (input: GoalInput) => string | null;
  onCancel: () => void;
}

const GROUPS: CategoryGroup[] = ['religious', 'worldly'];

export default function GoalForm({ initial, categories, onSubmit, onCancel }: GoalFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? categories[0]?.id ?? '');
  const [quarter, setQuarter] = useState<string>(initial?.quarter ? String(initial.quarter) : '');
  const [week, setWeek] = useState<string>(initial?.week ? String(initial.week) : '');
  const [priority, setPriority] = useState<GoalPriority>(initial?.priority ?? 'medium');
  const [startDate, setStartDate] = useState(initial?.startDate ?? '');
  const [targetDate, setTargetDate] = useState(initial?.targetDate ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [error, setError] = useState<string | null>(null);

  const handleQuarter = (value: string) => {
    setQuarter(value);
    if (week && getWeek(Number(week))?.quarter !== Number(value)) setWeek('');
  };

  const handleWeek = (value: string) => {
    setWeek(value);
    const info = value ? getWeek(Number(value)) : null;
    if (info) setQuarter(String(info.quarter));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(
      onSubmit({
        title,
        description,
        categoryId,
        quarter: quarter ? (Number(quarter) as QuarterId) : null,
        week: week ? Number(week) : null,
        priority,
        startDate: startDate || null,
        targetDate: targetDate || null,
        notes,
      }),
    );
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <label className={styles.field}>
        <span>عنوان الهدف</span>
        <input
          value={title}
          maxLength={LIMITS.title + 20}
          autoFocus
          placeholder="مثال: أحفظ جزء عمّ"
          onChange={(e) => {
            setTitle(e.target.value);
            setError(null);
          }}
        />
      </label>

      <label className={styles.field}>
        <span>وصف مختصر</span>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={LIMITS.description + 50} />
      </label>

      <div className={styles.grid}>
        <label className={styles.field}>
          <span>التصنيف</span>
          <select aria-label="التصنيف" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {GROUPS.map((group) => (
              <optgroup key={group} label={GROUP_LABELS[group]}>
                {categories
                  .filter((c) => c.group === group)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          <span>الربع</span>
          <select aria-label="الربع" value={quarter} onChange={(e) => handleQuarter(e.target.value)}>
            <option value="">السنة كلها</option>
            {QUARTERS.map((q) => (
              <option key={q.id} value={q.id}>
                {q.label}: {q.name}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          <span>الأسبوع</span>
          <select aria-label="الأسبوع" value={week} onChange={(e) => handleWeek(e.target.value)} disabled={!quarter}>
            <option value="">بدون أسبوع محدد</option>
            {quarter &&
              getQuarterWeeks(Number(quarter) as QuarterId).map((w) => (
                <option key={w.number} value={w.number}>
                  الأسبوع {w.number}: {formatRange(w.start, w.end)}
                </option>
              ))}
          </select>
          {!quarter && <span className={styles.hint}>اختر ربعاً أولاً لتحديد أسبوع.</span>}
        </label>
      </div>

      <div className={styles.field}>
        <span>الأولوية</span>
        <div className={styles.segment} role="group" aria-label="الأولوية">
          {PRIORITY_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={priority === option.value}
              onClick={() => setPriority(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.grid}>
        <label className={styles.field}>
          <span>تاريخ البداية</span>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span>التاريخ المستهدف</span>
          <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
        </label>
      </div>

      <label className={styles.field}>
        <span>ملاحظات</span>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={LIMITS.notes + 50} />
      </label>

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}

      <div className={styles.actions}>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          إلغاء
        </button>
        <button type="submit" className="btn btn--primary">
          {initial ? 'حفظ التعديل' : 'إضافة الهدف'}
        </button>
      </div>
    </form>
  );
}
