import { ToastItemType } from "@/types/common";
import { create } from "zustand";

interface ToastState {
  toastList: ToastItemType[];
  addToastList: (toast: ToastItemType) => void;
  subtractToastList: (id: string) => void;
  success: (
    message: string,
    options?: { extraContent?: React.ReactNode }
  ) => void; // <-- 추가
}

export const useToastStore = create<ToastState>((set) => ({
  toastList: [],
  addToastList: (toast: ToastItemType) =>
    set((state) => ({ toastList: [...state.toastList, toast] })),
  subtractToastList: (id: string) =>
    set((state) => ({
      toastList: state.toastList.filter((toast) => toast.id !== id),
    })),
  success: (message, options) =>
    set((state) => ({
      toastList: [
        ...state.toastList,
        {
          id: crypto.randomUUID(),
          type: "success",
          message,
          extraContent: options?.extraContent, // 옵션으로 받음
        },
      ],
    })),
}));
