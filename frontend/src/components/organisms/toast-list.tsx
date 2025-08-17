import React from "react";
import { useToastStore } from "@/stores/toastStore";
import ToastItem from "./toast-item";

const ToastList: React.FC = () => {
  const { toastList, subtractToastList } = useToastStore();

  const handleClose = (id: string) => {
    subtractToastList(id);
  };

  if (toastList.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[10000] space-y-2">
      {toastList.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={handleClose} />
      ))}
    </div>
  );
};

export default ToastList;
