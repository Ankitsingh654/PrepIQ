import { create } from 'zustand';
import { User, AuthResponse } from '../types';

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (authData: AuthResponse) => void;
  logout: () => void;
  setToken: (token: string, refreshToken: string) => void;
  updateUser: (updatedUser: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Read initial state from localStorage
  const savedToken = localStorage.getItem('prepiq_token');
  const savedRefreshToken = localStorage.getItem('prepiq_refresh_token');
  const savedUserJson = localStorage.getItem('prepiq_user');
  let savedUser: User | null = null;
  
  if (savedUserJson) {
    try {
      savedUser = JSON.parse(savedUserJson);
    } catch (e) {
      localStorage.removeItem('prepiq_user');
    }
  }

  return {
    token: savedToken,
    refreshToken: savedRefreshToken,
    user: savedUser,
    isAuthenticated: !!savedToken && !!savedUser,
    login: (authData) => {
      const user: User = {
        username: authData.username,
        email: authData.email,
        fullName: authData.fullName,
        role: authData.role,
        dailyStreak: authData.dailyStreak,
        stateId: authData.stateId,
        stateName: authData.stateName,
        districtId: authData.districtId,
        districtName: authData.districtName,
        targetExam: authData.targetExam,
        onboardingCompleted: authData.onboardingCompleted,
        emailVerified: authData.emailVerified ?? false,
      };
      localStorage.setItem('prepiq_token', authData.token);
      localStorage.setItem('prepiq_refresh_token', authData.refreshToken);
      localStorage.setItem('prepiq_user', JSON.stringify(user));
      set({ token: authData.token, refreshToken: authData.refreshToken, user, isAuthenticated: true });
    },
    logout: () => {
      localStorage.removeItem('prepiq_token');
      localStorage.removeItem('prepiq_refresh_token');
      localStorage.removeItem('prepiq_user');
      set({ token: null, refreshToken: null, user: null, isAuthenticated: false });
    },
    setToken: (token, refreshToken) => {
      localStorage.setItem('prepiq_token', token);
      localStorage.setItem('prepiq_refresh_token', refreshToken);
      set({ token, refreshToken });
    },
    updateUser: (updatedUser) => {
      set((state) => {
        if (!state.user) return state;
        const newUser = { ...state.user, ...updatedUser };
        localStorage.setItem('prepiq_user', JSON.stringify(newUser));
        return { user: newUser };
      });
    }
  };
});
