import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { QuestionnaireData, PersonData, SiblingData, ParentData, PartnerData, OtherPersonData } from '@/types/genogram.types';

interface QuestionnaireState {
  currentStep: number;
  data: Partial<QuestionnaireData>;
  
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  updateData: (data: Partial<QuestionnaireData>) => void;
  resetQuestionnaire: () => void;
  loadExistingData: (data: QuestionnaireData) => void;
}

const initialData: Partial<QuestionnaireData> = {
  generations: 3,
  includeChildren: false,
  includePartners: false,
  siblings: [],
  partners: [],
  otherPeople: [],
};

export const useQuestionnaireStore = create<QuestionnaireState>()(
  persist(
    (set) => ({
      currentStep: 0,
      data: initialData,
      
      setStep: (step) => set({ currentStep: step }),
      
      nextStep: () => set((state) => ({ currentStep: state.currentStep + 1 })),
      
      prevStep: () => set((state) => ({ currentStep: Math.max(0, state.currentStep - 1) })),
      
      updateData: (newData) =>
        set((state) => ({
          data: { ...state.data, ...newData },
        })),
      
      resetQuestionnaire: () => set({ currentStep: 0, data: initialData }),
      
      loadExistingData: (data) => set({ data, currentStep: 0 }),
    }),
    {
      name: 'questionnaire-storage',
    }
  )
);
