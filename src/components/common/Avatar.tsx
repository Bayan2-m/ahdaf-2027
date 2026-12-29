import type { AvatarKey } from '../../types';
import { inkFor } from '../../services/profiles';
import { AVATAR_ICONS } from './avatarIcons';
import styles from './Avatar.module.css';

interface AvatarProps {
  avatar: AvatarKey;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function Avatar({ avatar, color, size = 'md' }: AvatarProps) {
  const Icon = AVATAR_ICONS[avatar];
  return (
    <span
      className={`${styles.avatar} ${styles[size]}`}
      style={{ background: color, color: inkFor(color) }}
      aria-hidden="true"
    >
      <Icon />
    </span>
  );
}
