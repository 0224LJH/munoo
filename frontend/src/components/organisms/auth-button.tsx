"use client";

import Link from "next/link";
import { useUserStore } from "@/stores/userStore";
import { logout as logoutApi } from "@/api/accounts";
import { devLog } from "@/utils/logger";
import React from "react";

type AuthButtonProps = {
  layout?: "inline" | "floating";
  className?: string;
  onAction?: () => void;
};

export default function AuthButton({
  layout = "inline",
  className = "",
  onAction,
}: AuthButtonProps) {
  const { isLogin, logout, hasHydrated } = useUserStore();

  const handleLogout = async () => {
    try {
      const response = await logoutApi();
      if (response?.status === 200) {
        logout();
        // 완전한 페이지 새로고침으로 모든 상태 초기화
        window.location.href = "/home";
      }
    } catch (error) {
      devLog(error);
    }
  };

  // Hydration 전에는 렌더링 안 함 (깜빡임 방지)
  if (!hasHydrated) return null;

  const wrapperClass =
    layout === "floating" ? "fixed top-4 right-4 z-[101]" : "";

  // 기본 버튼 스타일 (inline-flex로 한 줄에 정렬되도록, 높이/패딩 통일)
  const btnBase =
    "inline-flex items-center h-8 px-3 py-1.5 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors";

  return (
    <div className={wrapperClass}>
      {isLogin ? (
        <button onClick={handleLogout} className={`${btnBase} ${className}`}>
          로그아웃
        </button>
      ) : (
        <Link
          href="/login"
          onClick={onAction} // 드로어 안에서 쓰면 닫히도록
          className={`${btnBase} ${className}`}
        >
          로그인
        </Link>
      )}
    </div>
  );
}
