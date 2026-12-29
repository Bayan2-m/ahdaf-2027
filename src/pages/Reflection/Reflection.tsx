import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Modal from '../../components/common/Modal';
import { ReflectionForm } from '../../components/reviews/ReviewForms';
import { useUserData } from '../../hooks/useUserData';
import { addReflection, deleteReflection, updateReflection, type ReflectionInput } from '../../services/reviews';
import type { Reflection } from '../../types';
import { formatArabicDate } from '../../utils/date';
import { errorMessage } from '../../utils/errors';
import styles from './Reflection.module.css';

const QUESTIONS: { key: keyof ReflectionInput; label: string }[] = [
  { key: 'feelings', label: 'كيف أشعر تجاه رحلتي؟' },
  { key: 'gratitude', label: 'ما الأمور التي أشعر بالامتنان لها؟' },
  { key: 'improve', label: 'ما العادات أو الأمور التي أريد تحسينها؟' },
  { key: 'message', label: 'ما الرسالة التي أريد تذكير نفسي بها؟' },
  { key: 'freeText', label: 'مساحة حرة' },
];

export default function Reflection() {
  const { data, updateData } = useUserData();
  const [formKey, setFormKey] = useState(0);
  const [editing, setEditing] = useState<Reflection | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Reflection | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const entries = [...data.reflections].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const handleAdd = (input: ReflectionInput): string | null => {
    try {
      updateData((d) => addReflection(d, input, new Date().toISOString()));
      setFormKey((k) => k + 1);
      setNotice(null);
      return null;
    } catch (err) {
      return errorMessage(err);
    }
  };

  const handleEdit = (input: ReflectionInput): string | null => {
    if (!editing) return null;
    const id = editing.id;
    try {
      updateData((d) => updateReflection(d, id, input, new Date().toISOString()));
      setEditing(null);
      setNotice(null);
      return null;
    } catch (err) {
      return errorMessage(err);
    }
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    try {
      updateData((d) => deleteReflection(d, id));
      setNotice(null);
    } catch (err) {
      setNotice(errorMessage(err));
    }
    setPendingDelete(null);
  };

  return (
    <div className={styles.page}>
      <header>
        <h1>وقفة مع نفسي</h1>
        <p className={styles.intro}>
          مساحة هادئة لك وحدك. اكتب ما تشعر به دون حكم، ويمكنك الرجوع إلى كل إدخال وتعديله في أي وقت.
        </p>
      </header>

      <section className={styles.section} aria-labelledby="new-reflection-heading">
        <h2 id="new-reflection-heading">إدخال جديد</h2>
        <ReflectionForm key={formKey} onSubmit={handleAdd} />
      </section>

      {notice && (
        <p role="alert" className={styles.notice}>
          {notice}
        </p>
      )}

      <section aria-labelledby="past-reflections-heading">
        <h2 id="past-reflections-heading">إدخالاتي السابقة</h2>
        {entries.length === 0 ? (
          <p className={styles.empty}>لم تكتب شيئاً بعد. ابدأ بكلمة واحدة فقط.</p>
        ) : (
          <ul className={styles.entries}>
            {entries.map((entry) => (
              <li key={entry.id} className={styles.entry}>
                <div className={styles.entryHeader}>
                  <span className={styles.date}>
                    {formatArabicDate(entry.createdAt, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    {entry.updatedAt !== entry.createdAt &&
                      ` · عُدّل ${formatArabicDate(entry.updatedAt, { day: 'numeric', month: 'long' })}`}
                  </span>
                  <div className={styles.buttons}>
                    <button type="button" className={styles.iconButton} aria-label="تعديل الإدخال" onClick={() => setEditing(entry)}>
                      <Pencil size={16} aria-hidden="true" />
                    </button>
                    <button type="button" className={styles.iconButton} aria-label="حذف الإدخال" onClick={() => setPendingDelete(entry)}>
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                {QUESTIONS.filter((q) => entry[q.key].trim() !== '').map((q) => (
                  <div key={q.key} className={styles.q}>
                    <span>{q.label}</span>
                    <p>{entry[q.key]}</p>
                  </div>
                ))}
              </li>
            ))}
          </ul>
        )}
      </section>

      {editing && (
        <Modal title="تعديل الإدخال" onClose={() => setEditing(null)}>
          <ReflectionForm initial={editing} onSubmit={handleEdit} onCancel={() => setEditing(null)} />
        </Modal>
      )}

      {pendingDelete && (
        <Modal title="حذف الإدخال؟" onClose={() => setPendingDelete(null)}>
          <div className={styles.confirm}>
            <p>سيُحذف هذا الإدخال نهائياً. لا يمكن التراجع عن ذلك.</p>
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
