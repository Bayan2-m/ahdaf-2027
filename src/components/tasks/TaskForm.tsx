import { useState, type FormEvent } from 'react';
import { PRIORITY_OPTIONS } from '../../utils/goals';
import { TASK_LIMITS, type TaskInput } from '../../services/tasks';
import type { Goal, GoalPriority, WeeklyTask } from '../../types';
import styles from './TaskForm.module.css';

interface TaskFormProps {
  initial?: WeeklyTask;
  goals: Goal[];
  onSubmit: (input: TaskInput) => string | null;
  onCancel: () => void;
}

export default function TaskForm({ initial, goals, onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? '');
  const [priority, setPriority] = useState<GoalPriority>(initial?.priority ?? 'medium');
  const [goalId, setGoalId] = useState(initial?.goalId ?? '');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(
      onSubmit({
        title,
        description,
        dueDate: dueDate || null,
        priority,
        goalId: goalId || null,
      }),
    );
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <label className={styles.field}>
        <span>عنوان المهمة</span>
        <input
          value={title}
          maxLength={TASK_LIMITS.title + 20}
          autoFocus
          placeholder="مثال: قراءة ثلاثين صفحة"
          onChange={(e) => {
            setTitle(e.target.value);
            setError(null);
          }}
        />
      </label>

      <label className={styles.field}>
        <span>وصف مختصر (اختياري)</span>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={TASK_LIMITS.description + 50} />
      </label>

      <div className={styles.grid}>
        <label className={styles.field}>
          <span>تاريخ الاستحقاق</span>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span>الهدف المرتبط</span>
          <select aria-label="الهدف المرتبط" value={goalId} onChange={(e) => setGoalId(e.target.value)}>
            <option value="">بدون ربط بهدف</option>
            {goals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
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
          {initial ? 'حفظ التعديل' : 'إضافة المهمة'}
        </button>
      </div>
    </form>
  );
}
