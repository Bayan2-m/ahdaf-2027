import { CalendarDays, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState, type CSSProperties, type FormEvent } from 'react';
import ProgressBar from '../common/ProgressBar';
import { useUserData } from '../../hooks/useUserData';
import {
  addGoalStep,
  removeGoalStep,
  setGoalCompleted,
  setGoalPriority,
  toggleGoalStep,
} from '../../services/goals';
import { getQuarter, getWeek, formatRange } from '../../utils/calendar';
import { formatArabicDate } from '../../utils/date';
import { errorMessage } from '../../utils/errors';
import {
  GROUP_LABELS,
  PRIORITY_OPTIONS,
  STATUS_LABELS,
  findCategory,
  getGoalProgress,
} from '../../utils/goals';
import type { CategoryDef, Goal, GoalPriority } from '../../types';
import styles from './GoalCard.module.css';

interface GoalCardProps {
  goal: Goal;
  categories: CategoryDef[];
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
  onError: (message: string | null) => void;
}

export default function GoalCard({ goal, categories, onEdit, onDelete, onError }: GoalCardProps) {
  const { updateData } = useUserData();
  const [stepTitle, setStepTitle] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const category = findCategory(goal.categoryId, categories);
  const progress = getGoalProgress(goal);
  const hasSteps = goal.steps.length > 0;
  const completed = goal.status === 'completed';
  const quarter = goal.quarter ? getQuarter(goal.quarter) : null;
  const week = goal.week ? getWeek(goal.week) : null;

  const run = (action: () => void): boolean => {
    try {
      action();
      setLocalError(null);
      onError(null);
      return true;
    } catch (error) {
      setLocalError(errorMessage(error));
      return false;
    }
  };

  const handleAddStep = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const now = new Date().toISOString();
    if (run(() => updateData((d) => addGoalStep(d, goal.id, stepTitle, now)))) setStepTitle('');
  };

  const handlePriority = (value: GoalPriority) => {
    const now = new Date().toISOString();
    run(() => updateData((d) => setGoalPriority(d, goal.id, value, now)));
  };

  return (
    <article className={styles.card} style={{ '--group-color': groupColor(category) } as CSSProperties}>
      <header className={styles.top}>
        <div className={styles.title}>
          <div className={styles.chips}>
            <span className={styles.chip}>{GROUP_LABELS[category.group]}</span>
            <span className={styles.muted}>{category.name}</span>
          </div>
          <h3>{goal.title}</h3>
        </div>
        <span className={styles.status} data-status={goal.status}>
          {STATUS_LABELS[goal.status]}
        </span>
      </header>

      {goal.description && <p className={styles.muted}>{goal.description}</p>}

      <div className={styles.chips}>
        <span className={styles.muted}>
          <CalendarDays size={16} aria-hidden="true" />{' '}
          {quarter ? quarter.label : 'السنة كلها'}
          {week ? `، الأسبوع ${week.number} (${formatRange(week.start, week.end)})` : ''}
        </span>
        {goal.targetDate && (
          <span className={styles.muted}>
            موعد الإنجاز: {formatArabicDate(goal.targetDate, { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        )}
      </div>

      <div className={styles.progress}>
        <ProgressBar value={progress.percent} label={`تقدم الهدف ${goal.title}`} />
        <p className={styles.muted}>
          {hasSteps
            ? `أنجزت ${progress.done} من ${progress.total} خطوات، ونسبة الإنجاز ${progress.percent}%`
            : completed
              ? 'مكتمل'
              : 'أضف خطوات لتتبع تقدمه بدقة.'}
        </p>
      </div>

      {hasSteps && (
        <ul className={styles.steps} aria-label="خطوات الهدف">
          {goal.steps.map((step) => (
            <li key={step.id} className={styles.step}>
              <label>
                <input
                  type="checkbox"
                  checked={step.done}
                  onChange={() => {
                    const now = new Date().toISOString();
                    run(() => updateData((d) => toggleGoalStep(d, goal.id, step.id, now)));
                  }}
                />
                <span className={step.done ? styles.done : undefined}>{step.title}</span>
              </label>
              <button
                type="button"
                className={styles.iconButton}
                aria-label={`حذف الخطوة ${step.title}`}
                onClick={() => {
                  const now = new Date().toISOString();
                  run(() => updateData((d) => removeGoalStep(d, goal.id, step.id, now)));
                }}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form className={styles.addStep} onSubmit={handleAddStep}>
        <input
          className={styles.input}
          value={stepTitle}
          onChange={(e) => setStepTitle(e.target.value)}
          placeholder="أضف خطوة صغيرة"
          aria-label={`خطوة جديدة لهدف ${goal.title}`}
          maxLength={150}
        />
        <button type="submit" className="btn btn--ghost">
          <Plus size={18} aria-hidden="true" /> إضافة خطوة
        </button>
      </form>

      {localError && (
        <p role="alert" className={styles.error}>
          {localError}
        </p>
      )}

      <div className={styles.actions}>
        <div className={styles.actionGroup}>
          <label>
            <span className="visually-hidden">أولوية الهدف</span>
            <select
              aria-label="أولوية الهدف"
              className={styles.select}
              value={goal.priority}
              onChange={(e) => handlePriority(e.target.value as GoalPriority)}
            >
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  أولوية {option.label}
                </option>
              ))}
            </select>
          </label>
          {!hasSteps && (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                const now = new Date().toISOString();
                run(() => updateData((d) => setGoalCompleted(d, goal.id, !completed, now)));
              }}
            >
              {completed ? 'إعادة فتح' : 'تحديد كمكتمل'}
            </button>
          )}
        </div>
        <div className={styles.actionGroup}>
          <button type="button" className="btn btn--ghost" onClick={() => onEdit(goal)}>
            <Pencil size={16} aria-hidden="true" /> تعديل
          </button>
          <button type="button" className={`btn btn--ghost`} onClick={() => onDelete(goal)}>
            <Trash2 size={16} aria-hidden="true" /> حذف
          </button>
        </div>
      </div>
    </article>
  );
}

function groupColor(category: CategoryDef): string {
  return category.group === 'religious' ? '#496B53' : '#C4A77D';
}
