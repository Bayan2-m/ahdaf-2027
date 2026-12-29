import type { AvatarKey, Profile, ProfileInput } from '../types';
import { readJSON, removeItem, writeJSON } from './storage';

const PROFILES_KEY = 'ahdaf2027:profiles';
const ACTIVE_KEY = 'ahdaf2027:active-profile';
export const MAX_NAME_LENGTH = 30;
const STORAGE_ERROR = 'تعذّر حفظ البيانات على هذا المتصفح. تحقق من إعدادات التخزين ثم حاول مرة أخرى.';

export const AVATARS: AvatarKey[] = ['leaf', 'sprout', 'sun', 'moon', 'mountain', 'feather', 'flower', 'star'];

export const AVATAR_LABELS: Record<AvatarKey, string> = {
  leaf: 'ورقة',
  sprout: 'برعم',
  sun: 'شمس',
  moon: 'قمر',
  mountain: 'جبل',
  feather: 'ريشة',
  flower: 'زهرة',
  star: 'نجمة',
};

export const PROFILE_COLORS = [
  { value: '#496B53', ink: '#FAF9F5', name: 'زيتي' },
  { value: '#344C3C', ink: '#FAF9F5', name: 'زيتي داكن' },
  { value: '#A8B9A1', ink: '#293E34', name: 'مريمية' },
  { value: '#C4A77D', ink: '#293E34', name: 'رملي' },
  { value: '#6F8A7A', ink: '#FAF9F5', name: 'أخضر هادئ' },
] as const;

export class ProfileError extends Error {}

export function inkFor(color: string): string {
  return PROFILE_COLORS.find((c) => c.value === color)?.ink ?? '#FAF9F5';
}

/** مفتاح بيانات مستقل لكل مستخدم، يُستخدم في كل الميزات القادمة. */
export function userDataKey(userId: string): string {
  return `ahdaf2027:data:${userId}`;
}

/** مسودة الرسالة غير المحفوظة، تبقى بعد تحديث الصفحة وتُحذف مع الملف. */
export function letterDraftKey(userId: string): string {
  return `ahdaf2027:letter-draft:${userId}`;
}

function isProfile(value: unknown): value is Profile {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    typeof v.avatar === 'string' &&
    (AVATARS as string[]).includes(v.avatar) &&
    typeof v.color === 'string' &&
    PROFILE_COLORS.some((c) => c.value === v.color) &&
    typeof v.createdAt === 'string' &&
    typeof v.updatedAt === 'string'
  );
}

export function validateProfileInput(input: ProfileInput): string | null {
  const name = input.name.trim();
  if (!name) return 'اكتب اسمك للمتابعة.';
  if (name.length > MAX_NAME_LENGTH) {
    return `الاسم طويل، اختر اسماً لا يتجاوز ${MAX_NAME_LENGTH} حرفاً.`;
  }
  if (!AVATARS.includes(input.avatar) || !PROFILE_COLORS.some((c) => c.value === input.color)) {
    return 'اختر صورة رمزية ولوناً من القائمة.';
  }
  return null;
}

export function loadProfiles(): Profile[] {
  const raw = readJSON<unknown>(PROFILES_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter(isProfile);
}

function persist(profiles: Profile[]): void {
  if (!writeJSON(PROFILES_KEY, profiles)) {
    throw new ProfileError(STORAGE_ERROR);
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createProfile(input: ProfileInput): Profile {
  const error = validateProfileInput(input);
  if (error) throw new ProfileError(error);

  const now = new Date().toISOString();
  const profile: Profile = {
    id: generateId(),
    name: input.name.trim(),
    avatar: input.avatar,
    color: input.color,
    createdAt: now,
    updatedAt: now,
  };
  persist([...loadProfiles(), profile]);
  return profile;
}

export function updateProfile(id: string, input: ProfileInput): Profile {
  const error = validateProfileInput(input);
  if (error) throw new ProfileError(error);

  const profiles = loadProfiles();
  const current = profiles.find((p) => p.id === id);
  if (!current) {
    throw new ProfileError('لم نجد هذا الملف الشخصي. ربما حُذف من هذا المتصفح.');
  }
  const updated: Profile = {
    ...current,
    name: input.name.trim(),
    avatar: input.avatar,
    color: input.color,
    updatedAt: new Date().toISOString(),
  };
  persist(profiles.map((p) => (p.id === id ? updated : p)));
  return updated;
}

export function deleteProfile(id: string): void {
  persist(loadProfiles().filter((p) => p.id !== id));
  removeItem(userDataKey(id));
  removeItem(letterDraftKey(id));
  if (getActiveProfileId() === id) {
    removeItem(ACTIVE_KEY);
  }
}

export function getActiveProfileId(): string | null {
  const id = readJSON<unknown>(ACTIVE_KEY, null);
  return typeof id === 'string' ? id : null;
}

export function setActiveProfileId(id: string | null): void {
  if (id === null) {
    removeItem(ACTIVE_KEY);
    return;
  }
  writeJSON(ACTIVE_KEY, id);
}
