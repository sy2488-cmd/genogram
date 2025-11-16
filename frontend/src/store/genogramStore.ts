import { create } from 'zustand';
import { Genogram } from '@/types/genogram.types';
import { genogramApi, GenogramListItem, CreateGenogramData, UpdateGenogramData } from '@/lib/genograms';

interface GenogramState {
  genograms: GenogramListItem[];
  currentGenogram: Genogram | null;
  isLoading: boolean;
  error: string | null;
  
  fetchGenograms: (folderId?: string) => Promise<void>;
  fetchGenogram: (id: string) => Promise<void>;
  createGenogram: (data: CreateGenogramData) => Promise<Genogram>;
  updateGenogram: (id: string, data: UpdateGenogramData) => Promise<void>;
  deleteGenogram: (id: string) => Promise<void>;
  duplicateGenogram: (id: string) => Promise<Genogram>;
  clearCurrentGenogram: () => void;
  clearError: () => void;
}

export const useGenogramStore = create<GenogramState>((set) => ({
  genograms: [],
  currentGenogram: null,
  isLoading: false,
  error: null,
  
  fetchGenograms: async (folderId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await genogramApi.list(folderId);
      set({ genograms: response.data, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to fetch genograms',
        isLoading: false,
      });
    }
  },
  
  fetchGenogram: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await genogramApi.get(id);
      set({ currentGenogram: response.data, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to fetch genogram',
        isLoading: false,
      });
    }
  },
  
  createGenogram: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await genogramApi.create(data);
      set({ isLoading: false });
      return response.data;
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to create genogram',
        isLoading: false,
      });
      throw error;
    }
  },
  
  updateGenogram: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await genogramApi.update(id, data);
      set({ currentGenogram: response.data, isLoading: false });
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to update genogram',
        isLoading: false,
      });
      throw error;
    }
  },
  
  deleteGenogram: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await genogramApi.delete(id);
      set((state) => ({
        genograms: state.genograms.filter((g) => g.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to delete genogram',
        isLoading: false,
      });
      throw error;
    }
  },
  
  duplicateGenogram: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await genogramApi.duplicate(id);
      set({ isLoading: false });
      return response.data;
    } catch (error: any) {
      set({
        error: error.response?.data?.error || 'Failed to duplicate genogram',
        isLoading: false,
      });
      throw error;
    }
  },
  
  clearCurrentGenogram: () => set({ currentGenogram: null }),
  clearError: () => set({ error: null }),
}));
