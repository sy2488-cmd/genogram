import { api } from './api';
import { Feedback } from '@/types/genogram.types';

export interface SubmitFeedbackData {
  feedbackType: 'bug' | 'feature' | 'general';
  message: string;
  genogramId?: string;
  pageUrl?: string;
}

export const feedbackApi = {
  submit: (data: SubmitFeedbackData) =>
    api.post<Feedback>('/feedback', data),
  
  list: (status?: string, type?: string) =>
    api.get<Feedback[]>('/feedback', {
      params: { status, type },
    }),
  
  get: (id: string) =>
    api.get<Feedback>(`/feedback/${id}`),
  
  updateStatus: (id: string, status: string, adminNotes?: string) =>
    api.patch<Feedback>(`/feedback/${id}`, { status, adminNotes }),
};
