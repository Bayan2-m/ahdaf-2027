import { createContext } from 'react';
import type { Profile, ProfileInput } from '../types';

export interface ProfileContextValue {
  profiles: Profile[];
  activeProfile: Profile | null;
  createProfile: (input: ProfileInput) => Profile;
  updateProfile: (id: string, input: ProfileInput) => Profile;
  deleteProfile: (id: string) => void;
  switchProfile: (id: string) => void;
}

export const ProfileContext = createContext<ProfileContextValue | null>(null);
