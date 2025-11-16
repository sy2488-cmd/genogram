import { api } from './api';
import { Folder } from '@/types/genogram.types';

export interface CreateFolderData {
  name: string;
  description?: string;
}

export interface UpdateFolderData {
  name?: string;
  description?: string;
}

export const folderApi = {
  list: () =>
    api.get<Folder[]>('/folders'),
  
  get: (id: string) =>
    api.get<Folder>(`/folders/${id}`),
  
  create: (data: CreateFolderData) =>
    api.post<Folder>('/folders', data),
  
  update: (id: string, data: UpdateFolderData) =>
    api.put<Folder>(`/folders/${id}`, data),
  
  delete: (id: string) =>
    api.delete(`/folders/${id}`),
};
