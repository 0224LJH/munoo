"use client";

import React, { useEffect } from "react";
import { useToastStore } from "@/stores/toastStore";
import ToastList from "./toast-list";

const Toast: React.FC = () => {
  const { toastList, subtractToastList } = useToastStore();

  // 자동으로 toast 제거 (5초 후)
  useEffect(() => {
    const timeouts: NodeJS.Timeout[] = [];

    toastList.forEach((toast) => {
      const timeout = setTimeout(() => {
        subtractToastList(toast.id);
      }, 3000); // 3초 후 자동 제거

      timeouts.push(timeout);
    });

    // 컴포넌트 언마운트 시 timeout 정리
    return () => {
      timeouts.forEach((timeout) => clearTimeout(timeout));
    };
  }, [toastList, subtractToastList]);

  return <ToastList />;
};

export default Toast;
