import { create } from 'zustand';
import { User } from '@/types/genogram.types';
import { authApi, LoginData, SignupData } from '@/lib/auth';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  
  login: (data: LoginData) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  error: null,
  
  login: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.login(data);
      localStorage.setItem('auth_token', response.data.token);
      set({ user: response.data.user, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to log in',
        isLoading: false,
      });
      throw error;
    }
  },
  
  signup: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.signup(data);
      localStorage.setItem('auth_token', response.data.token);
      set({ user: response.data.user, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to sign up',
        isLoading: false,
      });
      throw error;
    }
  },
  
  logout: () => {
    localStorage.removeItem('auth_token');
    set({ user: null });
  },
  
  fetchUser: async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      set({ isLoading: false });
      return;
    }
    
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.getMe();
      set({ user: response.data, isLoading: false });
    } catch (error: any) {
      localStorage.removeItem('auth_token');
      set({
        error: error.response?.data?.error || 'Failed to fetch user',
        isLoading: false,
        user: null,
      });
    }
  },
  
  clearError: () => set({ error: null }),
}));
