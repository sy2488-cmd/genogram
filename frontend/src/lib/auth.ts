import { api } from './api';
import { User } from '@/types/genogram.types';

export interface LoginData {
  email: string;
  password: string;
}

export interface SignupData extends LoginData {
  name?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const authApi = {
  signup: (data: SignupData) =>
    api.post<AuthResponse>('/auth/signup', data),
  
  login: (data: LoginData) =>
    api.post<AuthResponse>('/auth/login', data),
  
  getMe: () =>
    api.get<User>('/auth/me'),
  
  requestReset: (email: string) =>
    api.post('/auth/request-reset', { email }),
  
  resetPassword: (token: string, newPassword: string) =>
    api.post('/auth/reset-password', { token, newPassword }),
};
