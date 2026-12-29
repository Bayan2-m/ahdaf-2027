import { ChevronLeft } from 'lucide-react';
import type { Profile } from '../../types';
import { formatArabicDate } from '../../utils/date';
import Avatar from '../common/Avatar';
import styles from './ProfileCard.module.css';

interface ProfileCardProps {
  profile: Profile;
  onSelect: () => void;
}

export default function ProfileCard({ profile, onSelect }: ProfileCardProps) {
  return (
    <button type="button" className={styles.card} onClick={onSelect}>
      <Avatar avatar={profile.avatar} color={profile.color} />
      <span className={styles.text}>
        <strong>{profile.name}</strong>
        <small>آخر تحديث: {formatArabicDate(profile.updatedAt)}</small>
      </span>
      <ChevronLeft className={styles.arrow} aria-hidden="true" />
    </button>
  );
}
