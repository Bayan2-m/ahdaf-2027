import type { RefObject } from 'react';
import { Sprout } from 'lucide-react';
import { LETTER_FIELDS } from '../../services/letter';
import type { FinalLetter } from '../../types';
import { formatArabicDate } from '../../utils/date';
import styles from './LetterPreview.module.css';

interface LetterPreviewProps {
  letter: FinalLetter;
  name: string;
  containerRef: RefObject<HTMLDivElement | null>;
}

const fmt = (iso: string) => formatArabicDate(iso, { day: 'numeric', month: 'long', year: 'numeric' });

export default function LetterPreview({ letter, name, containerRef }: LetterPreviewProps) {
  const edited = letter.updatedAt !== letter.createdAt;
  return (
    <article ref={containerRef} className={`${styles.letter} print-area`} dir="rtl" lang="ar" aria-label="معاينة الرسالة">
      <div className={styles.top}>
        <Sprout size={18} aria-hidden="true" />
        <span>أهداف 2027 | لي وللشغوفين</span>
      </div>
      <h2 className={styles.title}>رسالة منّي إلى نفسي</h2>
      <p className={styles.subtitle}>نهاية 2027 🌱</p>
      <p className={styles.to}>إلى {name}</p>
      {LETTER_FIELDS.filter((f) => letter[f.key].trim() !== '').map((f) => (
        <section key={f.key} className={styles.block}>
          <h3>{f.label}</h3>
          <p>{letter[f.key]}</p>
        </section>
      ))}
      <footer className={styles.footer}>
        <span>كُتبت في {fmt(letter.createdAt)}</span>
        {edited && <span>آخر تعديل: {fmt(letter.updatedAt)}</span>}
      </footer>
    </article>
  );
}
