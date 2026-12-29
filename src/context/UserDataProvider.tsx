import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { useProfiles } from '../hooks/useProfiles';
import { EMPTY_USER_DATA, loadUserData, saveUserData } from '../services/userData';
import type { UserData } from '../types';
import { UserDataContext } from './userDataContext';

/** بيانات الملف النشط فقط. تتغيّر تلقائياً عند التبديل بين الملفات. */
export function UserDataProvider({ children }: { children: ReactNode }) {
  const { activeProfile } = useProfiles();
  const userId = activeProfile?.id ?? null;
  const [store, setStore] = useState<{ userId: string; data: UserData } | null>(null);

  const loaded = useMemo(() => (userId ? loadUserData(userId) : EMPTY_USER_DATA), [userId]);
  const data = store && store.userId === userId ? store.data : loaded;

  const updateData = useCallback(
    (mutate: (current: UserData) => UserData) => {
      if (!userId) throw new Error('لا يوجد ملف شخصي نشط.');
      const next = mutate(loadUserData(userId));
      saveUserData(userId, next);
      setStore({ userId, data: next });
    },
    [userId],
  );

  const value = useMemo(() => ({ data, updateData }), [data, updateData]);
  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>;
}
