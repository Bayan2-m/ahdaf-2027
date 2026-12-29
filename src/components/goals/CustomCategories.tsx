import { Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useUserData } from '../../hooks/useUserData';
import { addCustomCategory, removeCustomCategory } from '../../services/goals';
import { errorMessage } from '../../utils/errors';
import { GROUP_LABELS } from '../../utils/goals';
import type { CategoryGroup } from '../../types';
import styles from './CustomCategories.module.css';

export default function CustomCategories() {
  const { data, updateData } = useUserData();
  const [name, setName] = useState('');
  const [group, setGroup] = useState<CategoryGroup>('worldly');
  const [error, setError] = useState<string | null>(null);

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      updateData((d) => addCustomCategory(d, name, group));
      setName('');
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleRemove = (id: string) => {
    try {
      updateData((d) => removeCustomCategory(d, id));
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <section className={styles.section} aria-labelledby="custom-categories-heading">
      <h2 id="custom-categories-heading">تصنيفاتي</h2>
      <p className={styles.muted}>
        أضف تصنيفات تناسبك إلى جانب التصنيفات الجاهزة. التصنيف المستخدم في أهداف لا يمكن حذفه قبل نقل تلك الأهداف.
      </p>

      <form className={styles.form} onSubmit={handleAdd}>
        <label className={styles.field}>
          <span>اسم التصنيف</span>
          <input value={name} maxLength={50} onChange={(e) => setName(e.target.value)} placeholder="مثال: تطوير الذات" />
        </label>
        <label className={styles.field}>
          <span>نوعه</span>
          <select aria-label="نوع التصنيف" value={group} onChange={(e) => setGroup(e.target.value as CategoryGroup)}>
            <option value="religious">{GROUP_LABELS.religious}</option>
            <option value="worldly">{GROUP_LABELS.worldly}</option>
          </select>
        </label>
        <button type="submit" className="btn btn--ghost">
          <Plus size={18} aria-hidden="true" /> إضافة التصنيف
        </button>
      </form>

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}

      {data.customCategories.length === 0 ? (
        <p className={styles.muted}>لم تضف تصنيفات خاصة بعد.</p>
      ) : (
        <ul className={styles.list}>
          {data.customCategories.map((c) => (
            <li key={c.id} className={styles.item}>
              <span>
                {c.name} <span className={styles.muted}>({GROUP_LABELS[c.group]})</span>
              </span>
              <button
                type="button"
                className="btn btn--ghost"
                aria-label={`حذف التصنيف ${c.name}`}
                onClick={() => handleRemove(c.id)}
              >
                <Trash2 size={16} aria-hidden="true" /> حذف
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
