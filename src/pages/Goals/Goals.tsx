import { Plus, Target } from 'lucide-react';
import { useState } from 'react';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import CustomCategories from '../../components/goals/CustomCategories';
import GoalCard from '../../components/goals/GoalCard';
import GoalForm from '../../components/goals/GoalForm';
import { useUserData } from '../../hooks/useUserData';
import { createGoal, deleteGoal, updateGoal, type GoalInput } from '../../services/goals';
import type { CategoryGroup, Goal, GoalStatus } from '../../types';
import { errorMessage } from '../../utils/errors';
import { getAllCategories, findCategory, STATUS_LABELS, GROUP_LABELS } from '../../utils/goals';
import { summarizeGoals } from '../../utils/progress';
import styles from './Goals.module.css';

export default function Goals() {
  const { data, updateData } = useUserData();
  const [groupFilter, setGroupFilter] = useState<'all' | CategoryGroup>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | GoalStatus>('all');
  const [quarterFilter, setQuarterFilter] = useState('all');
  const [editor, setEditor] = useState<{ goal: Goal | null } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Goal | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const categories = getAllCategories(data.customCategories);
  const summary = summarizeGoals(data.goals);

  const visible = data.goals.filter((goal) => {
    if (groupFilter !== 'all' && findCategory(goal.categoryId, categories).group !== groupFilter) return false;
    if (statusFilter !== 'all' && goal.status !== statusFilter) return false;
    if (quarterFilter === 'none') return goal.quarter === null;
    if (quarterFilter !== 'all') return goal.quarter === Number(quarterFilter);
    return true;
  });

  const saveGoal = (input: GoalInput): string | null => {
    try {
      const stamp = new Date().toISOString();
      const editing = editor?.goal ?? null;
      if (editing) {
        const id = editing.id;
        updateData((d) => updateGoal(d, id, input, stamp));
      } else {
        updateData((d) => createGoal(d, input, stamp));
      }
      setEditor(null);
      setNotice(null);
      return null;
    } catch (error) {
      return errorMessage(error);
    }
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    try {
      updateData((d) => deleteGoal(d, id));
      setNotice(null);
    } catch (error) {
      setNotice(errorMessage(error));
    }
    setPendingDelete(null);
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>أهدافي</h1>
          <p>أهداف دينية ودنيوية، مرتبة بالأرباع والأسابيع، وكل هدف يتقدم بخطواته الصغيرة.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => setEditor({ goal: null })}>
          <Plus size={18} aria-hidden="true" /> إضافة هدف
        </button>
      </header>

      {notice && (
        <p role="alert" className={styles.notice}>
          {notice}
        </p>
      )}

      {data.goals.length === 0 ? (
        <EmptyState
          title="ما زالت الصفحة فارغة، وهذا أجمل وقت لتبدأ."
          text="أضف هدفاً واحداً الآن، ويمكنك تقسيمه إلى خطوات صغيرة لاحقاً."
        >
          <button type="button" className="btn btn--primary" onClick={() => setEditor({ goal: null })}>
            <Target size={18} aria-hidden="true" /> أضف أول هدف
          </button>
        </EmptyState>
      ) : (
        <>
          <dl className={styles.stats}>
            <div>
              <dt>الإجمالي</dt>
              <dd>{summary.total}</dd>
            </div>
            <div>
              <dt>مكتملة</dt>
              <dd>{summary.completed}</dd>
            </div>
            <div>
              <dt>قيد التنفيذ</dt>
              <dd>{summary.inProgress}</dd>
            </div>
            <div>
              <dt>لم تبدأ</dt>
              <dd>{summary.notStarted}</dd>
            </div>
          </dl>

          <div className={styles.filters}>
            <label>
              <span>التصنيف</span>
              <select aria-label="فلترة حسب التصنيف" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value as 'all' | CategoryGroup)}>
                <option value="all">الكل</option>
                <option value="religious">{GROUP_LABELS.religious}</option>
                <option value="worldly">{GROUP_LABELS.worldly}</option>
              </select>
            </label>
            <label>
              <span>الحالة</span>
              <select aria-label="فلترة حسب الحالة" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | GoalStatus)}>
                <option value="all">الكل</option>
                <option value="not_started">{STATUS_LABELS.not_started}</option>
                <option value="in_progress">{STATUS_LABELS.in_progress}</option>
                <option value="completed">{STATUS_LABELS.completed}</option>
              </select>
            </label>
            <label>
              <span>الربع</span>
              <select aria-label="فلترة حسب الربع" value={quarterFilter} onChange={(e) => setQuarterFilter(e.target.value)}>
                <option value="all">كل الأرباع</option>
                <option value="none">السنة كلها</option>
                <option value="1">الربع الأول</option>
                <option value="2">الربع الثاني</option>
                <option value="3">الربع الثالث</option>
                <option value="4">الربع الرابع</option>
              </select>
            </label>
          </div>

          {visible.length === 0 ? (
            <p>لا توجد أهداف تطابق هذا الفيلتر.</p>
          ) : (
            <div className={styles.list}>
              {visible.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  categories={categories}
                  onEdit={(g) => setEditor({ goal: g })}
                  onDelete={setPendingDelete}
                  onError={setNotice}
                />
              ))}
            </div>
          )}
        </>
      )}

      <CustomCategories />

      {editor && (
        <Modal title={editor.goal ? 'تعديل الهدف' : 'هدف جديد'} onClose={() => setEditor(null)}>
          <GoalForm
            initial={editor.goal ?? undefined}
            categories={categories}
            onSubmit={saveGoal}
            onCancel={() => setEditor(null)}
          />
        </Modal>
      )}

      {pendingDelete && (
        <Modal title="حذف الهدف؟" onClose={() => setPendingDelete(null)}>
          <div className={styles.confirm}>
            <p>
              سيُحذف هدف «{pendingDelete.title}» مع خطواته. لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className={styles.actions}>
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
    </div>
  );
}
