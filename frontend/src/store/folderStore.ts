import { create } from 'zustand';
import { Folder } from '@/types/genogram.types';
import { folderApi, CreateFolderData, UpdateFolderData } from '@/lib/folders';

interface FolderState {
  folders: Folder[];
  currentFolder: Folder | null;
  isLoading: boolean;
  error: string | null;
  
  fetchFolders: () => Promise<void>;
  createFolder: (data: CreateFolderData) => Promise<Folder>;
  updateFolder: (id: string, data: UpdateFolderData) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useFolderStore = create<FolderState>((set) => ({
  folders: [],
  currentFolder: null,
  isLoading: false,
  error: null,
  
  fetchFolders: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await folderApi.list();
      set({ folders: response.data, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to fetch folders',
        isLoading: false,
      });
    }
  },
  
  createFolder: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await folderApi.create(data);
      set((state) => ({
        folders: [...state.folders, response.data],
        isLoading: false,
      }));
      return response.data;
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to create folder',
        isLoading: false,
      });
      throw error;
    }
  },
  
  updateFolder: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await folderApi.update(id, data);
      set((state) => ({
        folders: state.folders.map((f) => (f.id === id ? response.data : f)),
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to update folder',
        isLoading: false,
      });
      throw error;
    }
  },
  
  deleteFolder: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await folderApi.delete(id);
      set((state) => ({
        folders: state.folders.filter((f) => f.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to delete folder',
        isLoading: false,
      });
      throw error;
    }
  },
  
  clearError: () => set({ error: null }),
}));
