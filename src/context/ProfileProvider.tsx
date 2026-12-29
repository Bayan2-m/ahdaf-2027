import { useCallback, useMemo, useState, type ReactNode } from 'react';
import {
  createProfile,
  deleteProfile,
  getActiveProfileId,
  loadProfiles,
  setActiveProfileId,
  updateProfile,
} from '../services/profiles';
import type { ProfileInput } from '../types';
import { ProfileContext } from './profileContext';

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(() => {
    const profiles = loadProfiles();
    const storedId = getActiveProfileId();
    const activeId = storedId && profiles.some((p) => p.id === storedId) ? storedId : null;
    return { profiles, activeId };
  });

  const refresh = useCallback(() => {
    setState((s) => ({ ...s, profiles: loadProfiles() }));
  }, []);

  const createProfileAction = useCallback(
    (input: ProfileInput) => {
      const profile = createProfile(input);
      refresh();
      return profile;
    },
    [refresh],
  );

  const updateProfileAction = useCallback(
    (id: string, input: ProfileInput) => {
      const profile = updateProfile(id, input);
      refresh();
      return profile;
    },
    [refresh],
  );

  const deleteProfileAction = useCallback((id: string) => {
    deleteProfile(id);
    setState((s) => ({
      profiles: loadProfiles(),
      activeId: s.activeId === id ? null : s.activeId,
    }));
  }, []);

  const switchProfile = useCallback((id: string) => {
    setActiveProfileId(id);
    setState((s) => ({ ...s, activeId: id }));
  }, []);

  const activeProfile = useMemo(
    () => state.profiles.find((p) => p.id === state.activeId) ?? null,
    [state],
  );

  const value = useMemo(
    () => ({
      profiles: state.profiles,
      activeProfile,
      createProfile: createProfileAction,
      updateProfile: updateProfileAction,
      deleteProfile: deleteProfileAction,
      switchProfile,
    }),
    [state.profiles, activeProfile, createProfileAction, updateProfileAction, deleteProfileAction, switchProfile],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}
