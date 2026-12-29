import { createContext } from 'react';
import type { UserData } from '../types';

export interface UserDataContextValue {
  data: UserData;
  updateData: (mutate: (current: UserData) => UserData) => void;
}

export const UserDataContext = createContext<UserDataContextValue | null>(null);
