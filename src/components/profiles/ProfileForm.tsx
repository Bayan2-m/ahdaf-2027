import { useState, type FormEvent } from 'react';
import { AVATARS, AVATAR_LABELS, MAX_NAME_LENGTH, PROFILE_COLORS } from '../../services/profiles';
import type { AvatarKey, Profile, ProfileInput } from '../../types';
import Avatar from '../common/Avatar';
import { AVATAR_ICONS } from '../common/avatarIcons';
import styles from './ProfileForm.module.css';

interface ProfileFormProps {
  initial?: Profile;
  submitLabel: string;
  /** يعيد رسالة الخطأ عند الفشل، أو null عند النجاح. */
  onSubmit: (input: ProfileInput) => string | null;
  onCancel?: () => void;
}

export default function ProfileForm({ initial, submitLabel, onSubmit, onCancel }: ProfileFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [avatar, setAvatar] = useState<AvatarKey>(initial?.avatar ?? 'leaf');
  const [color, setColor] = useState<string>(initial?.color ?? PROFILE_COLORS[0].value);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(onSubmit({ name, avatar, color }));
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.preview}>
        <Avatar avatar={avatar} color={color} size="lg" />
        <p>{name.trim() || 'اسمك هنا'}</p>
      </div>

      <label className={styles.field}>
        <span>الاسم</span>
        <input
          value={name}
          maxLength={MAX_NAME_LENGTH + 10}
          autoFocus
          placeholder="مثال: سارة"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'profile-form-error' : undefined}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
        />
      </label>

      <fieldset className={styles.fieldset}>
        <legend>الصورة الرمزية</legend>
        <div className={styles.options}>
          {AVATARS.map((key) => {
            const Icon = AVATAR_ICONS[key];
            return (
              <button
                key={key}
                type="button"
                title={AVATAR_LABELS[key]}
                aria-label={AVATAR_LABELS[key]}
                aria-pressed={avatar === key}
                className={`${styles.avatarOption} ${avatar === key ? styles.selected : ''}`}
                onClick={() => {
                  setAvatar(key);
                  setError(null);
                }}
              >
                <Icon aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend>اللون المميز</legend>
        <div className={styles.options}>
          {PROFILE_COLORS.map((option) => (
            <button
              key={option.value}
              type="button"
              title={option.name}
              aria-label={option.name}
              aria-pressed={color === option.value}
              className={`${styles.swatch} ${color === option.value ? styles.selected : ''}`}
              style={{ background: option.value }}
              onClick={() => {
                setColor(option.value);
                setError(null);
              }}
            />
          ))}
        </div>
      </fieldset>

      {error && (
        <p id="profile-form-error" role="alert" className={styles.error}>
          {error}
        </p>
      )}

      <div className={styles.actions}>
        {onCancel && (
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            إلغاء
          </button>
        )}
        <button type="submit" className="btn btn--primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
