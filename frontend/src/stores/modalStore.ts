import { create } from 'zustand'
import { ProgramDetail } from '@/types';

export interface ModalStore<T> {
  isOpen: boolean;
  selectedItem: T | null;
  open: (item: T) => void;
  close: () => void;
}

export const createModalStore = <T>() =>
  create<ModalStore<T>>((set) => ({
    isOpen: false,
    selectedItem: null,
    open: (item: T) => set({ isOpen: true, selectedItem: item }),
    close: () => set({ isOpen: false, selectedItem: null }),
  }));


 export const useProgramDetailStore = createModalStore<ProgramDetail>()