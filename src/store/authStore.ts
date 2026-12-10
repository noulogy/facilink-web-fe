import { create } from 'zustand';
import { UserProfile } from '../types/api';

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: UserProfile) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  const savedToken = localStorage.getItem('facilink_access_token');
  const savedUser = localStorage.getItem('facilink_user_profile');

  return {
    token: savedToken,
    user: savedUser ? JSON.parse(savedUser) : null,
    isAuthenticated: !!savedToken,
    login: (token, user) => {
      localStorage.setItem('facilink_access_token', token);
      localStorage.setItem('facilink_user_profile', JSON.stringify(user));
      set({ token, user, isAuthenticated: true });
    },
    logout: () => {
      localStorage.removeItem('facilink_access_token');
      localStorage.removeItem('facilink_user_profile');
      set({ token: null, user: null, isAuthenticated: false });
    },
  };
});

