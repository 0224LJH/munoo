import { useToastStore } from "@/stores/toastStore";
import { ToastType } from "@/types/common";

// Toast 유틸리티 함수들
export const useToast = () => {
  const { addToastList } = useToastStore();

  const showToast = (type: ToastType, message: string) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    addToastList({
      id,
      type,
      message,
    });
  };

  const success = (message: string) => showToast("success", message);
  const warning = (message: string) => showToast("warning", message);
  const error = (message: string) => showToast("error", message);

  return {
    showToast,
    success,
    warning,
    error,
  };
};

// 전역 함수로도 사용할 수 있도록 - Zustand store를 직접 import해서 사용
export const showToastGlobal = (type: ToastType, message: string) => {
  // Zustand store를 직접 가져와서 사용
  const { addToastList } = useToastStore.getState();
  const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
  addToastList({
    id,
    type,
    message,
  });
};

export const showSuccessGlobal = (message: string) =>
  showToastGlobal("success", message);
export const showWarningGlobal = (message: string) =>
  showToastGlobal("warning", message);
export const showErrorGlobal = (message: string) =>
  showToastGlobal("error", message);
