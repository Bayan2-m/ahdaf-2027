import { Plus, Sprout, Users } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProfileCard from '../../components/profiles/ProfileCard';
import ProfileForm from '../../components/profiles/ProfileForm';
import { useProfiles } from '../../hooks/useProfiles';
import type { ProfileInput } from '../../types';
import styles from './Welcome.module.css';

type Step = 'menu' | 'create' | 'select';

export default function Welcome() {
  const { profiles, createProfile, switchProfile } = useProfiles();
  const navigate = useNavigate();
  const hasProfiles = profiles.length > 0;
  const [step, setStep] = useState<Step>(hasProfiles ? 'menu' : 'create');

  const handleCreate = (input: ProfileInput): string | null => {
    try {
      const profile = createProfile(input);
      switchProfile(profile.id);
      navigate('/home', { replace: true });
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : 'حدث خطأ غير متوقع. حاول مرة أخرى.';
    }
  };

  const handleSelect = (id: string) => {
    switchProfile(id);
    navigate('/home');
  };

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.brand}>
          <Sprout size={24} aria-hidden="true" />
          <span>أهداف 2027 | لي وللشغوفين</span>
        </div>
        <h1>أهلاً بك في أهداف 2027</h1>
        <p className={styles.lead}>كل رحلة عظيمة تبدأ بخطوة صغيرة.</p>

        {step === 'menu' && (
          <div className={styles.options}>
            <button type="button" className={styles.option} onClick={() => setStep('create')}>
              <Plus size={24} aria-hidden="true" />
              <span>
                <strong>إنشاء ملف شخصي</strong>
                <small>ابدأ ملفاً جديداً باسمك وصورتك.</small>
              </span>
            </button>
            <button
              type="button"
              className={styles.option}
              onClick={() => setStep('select')}
              disabled={!hasProfiles}
            >
              <Users size={24} aria-hidden="true" />
              <span>
                <strong>الدخول إلى ملف موجود</strong>
                <small>
                  {hasProfiles ? 'اختر ملفك واستمر من حيث توقفت.' : 'لا توجد ملفات على هذا المتصفح بعد.'}
                </small>
              </span>
            </button>
          </div>
        )}

        {step === 'select' && (
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>اختر ملفك</h2>
              <button type="button" className="btn btn--ghost" onClick={() => setStep('menu')}>
                رجوع
              </button>
            </div>
            <div className={styles.list}>
              {profiles.map((profile) => (
                <ProfileCard key={profile.id} profile={profile} onSelect={() => handleSelect(profile.id)} />
              ))}
            </div>
          </div>
        )}

        {step === 'create' && (
          <div className={styles.section}>
            <h2>ملفك الجديد</h2>
            <ProfileForm
              submitLabel="ابدأ رحلتي"
              onSubmit={handleCreate}
              onCancel={hasProfiles ? () => setStep('menu') : undefined}
            />
          </div>
        )}

        <p className={styles.note}>تُحفظ الملفات على هذا المتصفح فقط، ولا تتزامن بين الأجهزة.</p>
      </section>
    </main>
  );
}
