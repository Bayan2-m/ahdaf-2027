import {
  Feather,
  Flower2,
  Leaf,
  Moon,
  Mountain,
  Sprout,
  Star,
  Sun,
  type LucideIcon,
} from 'lucide-react';
import type { AvatarKey } from '../../types';

export const AVATAR_ICONS: Record<AvatarKey, LucideIcon> = {
  leaf: Leaf,
  sprout: Sprout,
  sun: Sun,
  moon: Moon,
  mountain: Mountain,
  feather: Feather,
  flower: Flower2,
  star: Star,
};
