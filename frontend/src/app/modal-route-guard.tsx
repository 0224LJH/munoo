"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { closeAllModals } from "@/stores/modalStore";

export default function ModalRouteGuard() {
  const pathname = usePathname();

  useEffect(() => {
    closeAllModals(); // 라우트 변경 시 열린 모달 전부 닫기
  }, [pathname]);

  return null;
}
