import { Printer, FileDown } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import LetterPreview from '../../components/letter/LetterPreview';
import { useProfiles } from '../../hooks/useProfiles';
import { useToday } from '../../hooks/useToday';
import { useUserData } from '../../hooks/useUserData';
import { readJSON, removeItem, writeJSON } from '../../services/storage';
import { letterDraftKey } from '../../services/profiles';
import {
  answersFromLetter,
  EMPTY_ANSWERS,
  LETTER_FIELDS,
  LETTER_LIMIT,
  saveFinalLetter,
  type LetterAnswers,
  type LetterKey,
} from '../../services/letter';
import { getWeeksPassed } from '../../utils/calendar';
import { formatArabicDate } from '../../utils/date';
import { errorMessage } from '../../utils/errors';
import { exportElementToPdf } from '../../utils/pdf';
import { summarizeGoals } from '../../utils/progress';
import { summarizeTasks } from '../../utils/tasks';
import styles from './Message.module.css';

function parseDraft(raw: unknown): LetterAnswers | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const record = raw as Record<string, unknown>;
  const answers = { ...EMPTY_ANSWERS };
  for (const f of LETTER_FIELDS) {
    const value = record[f.key];
    if (typeof value !== 'string') return null;
    answers[f.key] = value;
  }
  return answers;
}

export default function Message() {
  const { activeProfile } = useProfiles();
  const { data, updateData } = useUserData();
  const today = useToday();
  const previewRef = useRef<HTMLDivElement>(null);
  const draftKey = letterDraftKey(activeProfile?.id ?? '');
  const saved = data.finalLetter;
  const savedAnswers = answersFromLetter(saved);

  // المسودة غير المحفوظة تُستعاد بعد تحديث الصفحة
  const [initialDraft] = useState<LetterAnswers | null>(() => parseDraft(readJSON<unknown>(draftKey, null)));
  const [answers, setAnswers] = useState<LetterAnswers>(() => initialDraft ?? savedAnswers);
  const [restored] = useState(() => initialDraft !== null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const dirty = LETTER_FIELDS.some((f) => answers[f.key] !== savedAnswers[f.key]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (!activeProfile) return null;

  const goals = summarizeGoals(data.goals);
  const tasks = summarizeTasks(data.weeklyTasks);
  const weeksPassed = getWeeksPassed(today);

  const change = (key: LetterKey, value: string) => {
    const next = { ...answers, [key]: value };
    setAnswers(next);
    setNotice(null);
    writeJSON(draftKey, next);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      updateData((d) => saveFinalLetter(d, answers, new Date().toISOString()));
      removeItem(draftKey);
      setError(null);
      setNotice(saved ? 'تم حفظ التعديلات على رسالتك.' : 'تم حفظ رسالتك. يمكنك تعديلها في أي وقت.');
    } catch (err) {
      setNotice(null);
      setError(errorMessage(err));
    }
  };

  const handleExport = async () => {
    if (!previewRef.current) return;
    setExporting(true);
    setError(null);
    try {
      await exportElementToPdf(previewRef.current, 'letter-to-myself-2027.pdf', '#f1ebdd');
    } catch (err) {
      setError(errorMessage(err, 'تعذّر تصدير الملف. حاول مرة أخرى.'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className={styles.page}>
      <header>
        <h1>رسالة منّي إلى نفسي | نهاية 2027 🌱</h1>
        <p className={styles.intro}>
          مساحة هادئة لك وحدك. اكتب بعد أن تنتهي السنة، ثم اقرأها متى احتجت إلى أن تتذكر نفسك.
        </p>
      </header>

      <section className={styles.section} aria-labelledby="journey-heading">
        <h2 id="journey-heading">رحلتك في أرقام</h2>
        <p className={styles.muted}>هذه الأرقام للقراءة فقط، وتُحسب تلقائياً من بياناتك.</p>
        <dl className={styles.stats}>
          <div>
            <dt>أهداف مكتملة</dt>
            <dd>
              {goals.completed} من {goals.total}
            </dd>
          </div>
          <div>
            <dt>تقدم الأهداف</dt>
            <dd>{goals.percent}%</dd>
          </div>
          <div>
            <dt>مهام منجزة</dt>
            <dd>
              {tasks.done} من {tasks.total}
            </dd>
          </div>
          <div>
            <dt>مراجعات أسبوعية</dt>
            <dd>{data.weeklyReviews.length}</dd>
          </div>
          <div>
            <dt>إدخالات التأمل</dt>
            <dd>{data.reflections.length}</dd>
          </div>
          <div>
            <dt>أسابيع انقضت</dt>
            <dd>{weeksPassed} من 48</dd>
          </div>
        </dl>
      </section>

      <section className={styles.section} aria-labelledby="letter-form-heading">
        <h2 id="letter-form-heading">اكتب رسالتك</h2>
        {restored && !saved && (
          <p role="status" className={styles.notice}>
            استعدنا مسودتك غير المحفوظة من آخر مرة.
          </p>
        )}
        <form className={styles.form} onSubmit={handleSave} noValidate>
          {LETTER_FIELDS.map((f) => (
            <div key={f.key} className={styles.field}>
              <label htmlFor={`letter-${f.key}`}>{f.label}</label>
              <textarea
                id={`letter-${f.key}`}
                value={answers[f.key]}
                maxLength={LETTER_LIMIT + 50}
                onChange={(e) => change(f.key, e.target.value)}
              />
            </div>
          ))}

          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
          {notice && !error && (
            <p role="status" className={styles.notice}>
              {notice}
            </p>
          )}

          <div className={styles.footer}>
            <span className={styles.muted}>
              {dirty ? 'هناك تعديلات لم تُحفظ بعد.' : saved ? `آخر حفظ: ${formatArabicDate(saved.updatedAt, { day: 'numeric', month: 'long', year: 'numeric' })}` : 'لم تُحفظ الرسالة بعد.'}
            </span>
            <div className={styles.actions}>
              <button type="submit" className="btn btn--primary">
                {saved ? 'حفظ التعديلات' : 'حفظ الرسالة'}
              </button>
            </div>
          </div>
        </form>
      </section>

      <section className={styles.section} aria-labelledby="preview-heading">
        <div className={styles.previewBar}>
          <h2 id="preview-heading">معاينة الرسالة</h2>
          {saved && (
            <div className={`${styles.actions} no-print`}>
              <button type="button" className="btn btn--ghost" onClick={() => window.print()}>
                <Printer size={18} aria-hidden="true" /> طباعة
              </button>
              <button type="button" className="btn btn--primary" onClick={handleExport} disabled={exporting}>
                <FileDown size={18} aria-hidden="true" /> {exporting ? 'جارٍ التصدير...' : 'تصدير PDF'}
              </button>
            </div>
          )}
        </div>
        {saved ? (
          <>
            {dirty && (
              <p className={styles.muted}>المعاينة تعرض آخر نسخة محفوظة من رسالتك.</p>
            )}
            <LetterPreview letter={saved} name={activeProfile.name} containerRef={previewRef} />
          </>
        ) : (
          <p className={styles.muted}>ستظهر معاينة رسالتك هنا بعد حفظها.</p>
        )}
      </section>
    </div>
  );
}
