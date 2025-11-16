import { api } from './api';
import { Genogram, QuestionnaireData } from '@/types/genogram.types';

export interface CreateGenogramData {
  title: string;
  description?: string;
  generations: 3 | 4;
  folderId?: string;
  questionnaireData: QuestionnaireData;
}

export interface UpdateGenogramData {
  title?: string;
  description?: string;
  folderId?: string | null;
  questionnaireData?: QuestionnaireData;
}

export interface GenogramListItem {
  id: string;
  title: string;
  description?: string;
  generations: 3 | 4;
  folderId?: string;
  folderName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const genogramApi = {
  list: (folderId?: string) =>
    api.get<GenogramListItem[]>('/genograms', {
      params: folderId ? { folderId } : {},
    }),
  
  get: (id: string) =>
    api.get<Genogram>(`/genograms/${id}`),
  
  create: (data: CreateGenogramData) =>
    api.post<Genogram>('/genograms', data),
  
  update: (id: string, data: UpdateGenogramData) =>
    api.put<Genogram>(`/genograms/${id}`, data),
  
  delete: (id: string) =>
    api.delete(`/genograms/${id}`),
  
  duplicate: (id: string) =>
    api.post<Genogram>(`/genograms/${id}/duplicate`),
};
