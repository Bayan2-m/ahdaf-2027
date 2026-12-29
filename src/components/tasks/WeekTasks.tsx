import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Modal from '../common/Modal';
import ProgressBar from '../common/ProgressBar';
import TaskForm from './TaskForm';
import { useUserData } from '../../hooks/useUserData';
import { createTask, deleteTask, toggleTask, updateTask, type TaskInput } from '../../services/tasks';
import { formatArabicDate } from '../../utils/date';
import { errorMessage } from '../../utils/errors';
import { PRIORITY_OPTIONS } from '../../utils/goals';
import { getWeekTasks, summarizeTasks } from '../../utils/tasks';
import type { WeeklyTask } from '../../types';
import styles from './WeekTasks.module.css';

export default function WeekTasks({ weekNumber }: { weekNumber: number }) {
  const { data, updateData } = useUserData();
  const [editor, setEditor] = useState<{ task: WeeklyTask | null } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<WeeklyTask | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const tasks = getWeekTasks(data.weeklyTasks, weekNumber);
  const summary = summarizeTasks(tasks);
  const goalTitle = (id: string | null) => (id ? data.goals.find((g) => g.id === id)?.title ?? null : null);

  const saveTask = (input: TaskInput): string | null => {
    try {
      const stamp = new Date().toISOString();
      const editing = editor?.task ?? null;
      if (editing) {
        const id = editing.id;
        updateData((d) => updateTask(d, id, input, stamp));
      } else {
        updateData((d) => createTask(d, weekNumber, input, stamp));
      }
      setEditor(null);
      setNotice(null);
      return null;
    } catch (error) {
      return errorMessage(error);
    }
  };

  const handleToggle = (task: WeeklyTask) => {
    try {
      const stamp = new Date().toISOString();
      updateData((d) => toggleTask(d, task.id, stamp));
      setNotice(null);
    } catch (error) {
      setNotice(errorMessage(error));
    }
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    try {
      updateData((d) => deleteTask(d, id));
      setNotice(null);
    } catch (error) {
      setNotice(errorMessage(error));
    }
    setPendingDelete(null);
  };

  return (
    <section className={styles.section} aria-labelledby="week-tasks-heading">
      <div className={styles.header}>
        <h2 id="week-tasks-heading">مهام الأسبوع</h2>
        <button type="button" className="btn btn--ghost" onClick={() => setEditor({ task: null })}>
          <Plus size={18} aria-hidden="true" /> إضافة مهمة
        </button>
      </div>

      {summary.total > 0 && (
        <div>
          <ProgressBar value={summary.percent} label={`نسبة إنجاز مهام الأسبوع ${weekNumber}`} />
          <p className={styles.muted}>
            أنجزت {summary.done} من {summary.total} مهام، ونسبة الإنجاز {summary.percent}%
          </p>
        </div>
      )}

      {notice && (
        <p role="alert" className={styles.error}>
          {notice}
        </p>
      )}

      {tasks.length === 0 ? (
        <p className={styles.muted}>لا توجد مهام لهذا الأسبوع بعد. أضف مهمة صغيرة تبدأ بها.</p>
      ) : (
        <ul className={styles.list}>
          {tasks.map((task) => {
            const goal = goalTitle(task.goalId);
            const priority = PRIORITY_OPTIONS.find((p) => p.value === task.priority)?.label ?? '';
            return (
              <li key={task.id} className={styles.item} data-done={task.done}>
                <label className={styles.check}>
                  <input
                    type="checkbox"
                    checked={task.done}
                    aria-label={`إنجاز المهمة ${task.title}`}
                    onChange={() => handleToggle(task)}
                  />
                </label>
                <div className={styles.body}>
                  <span className={`${styles.title} ${task.done ? styles.done : ''}`}>{task.title}</span>
                  {task.description && <span className={styles.muted}>{task.description}</span>}
                  <div className={styles.chips}>
                    <span className={styles.chip}>أولوية {priority}</span>
                    {task.dueDate && (
                      <span className={styles.chip}>
                        الاستحقاق: {formatArabicDate(task.dueDate, { day: 'numeric', month: 'long' })}
                      </span>
                    )}
                    <span className={styles.chip}>{goal ? `مرتبطة بهدف: ${goal}` : 'بدون ربط بهدف'}</span>
                  </div>
                </div>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.iconButton}
                    aria-label={`تعديل المهمة ${task.title}`}
                    onClick={() => setEditor({ task })}
                  >
                    <Pencil size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={styles.iconButton}
                    aria-label={`حذف المهمة ${task.title}`}
                    onClick={() => setPendingDelete(task)}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editor && (
        <Modal title={editor.task ? 'تعديل المهمة' : 'مهمة جديدة'} onClose={() => setEditor(null)}>
          <TaskForm
            initial={editor.task ?? undefined}
            goals={data.goals}
            onSubmit={saveTask}
            onCancel={() => setEditor(null)}
          />
        </Modal>
      )}

      {pendingDelete && (
        <Modal title="حذف المهمة؟" onClose={() => setPendingDelete(null)}>
          <div className={styles.confirm}>
            <p>ستُحذف مهمة «{pendingDelete.title}» نهائياً. الأهداف المرتبطة بها لن تتأثر.</p>
            <div className={styles.buttonRow}>
              <button type="button" className="btn btn--danger" onClick={confirmDelete}>
                حذف نهائي
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => setPendingDelete(null)}>
                إلغاء
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
