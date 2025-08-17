"use client";

import { useEffect, useState } from "react";
import { useUserStore, getUserId } from "@/stores/userStore";

export default function Account() {
  const [mounted, setMounted] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const { isLogin } = useUserStore();

  useEffect(() => {
    setMounted(true);
    const currentUserId = getUserId();
    setUserId(currentUserId || null);
  }, []); 

  // 서버 사이드에서는 아무것도 렌더링하지 않음
  if (!mounted) {
    return null;
  }

  // 로그인하지 않은 경우
  if (!isLogin || !userId) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-600">로그인 후 이용해주세요.</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="bg-white rounded-lg shadow-md p-6 w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">계정 정보</h1>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="font-medium text-gray-700">사용자 ID:</span>
            <span className="text-gray-900">{userId}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-medium text-gray-700">로그인 상태:</span>
            <span className="text-green-600 font-medium">로그인됨</span>
          </div>
        </div>
      </div>
    </div>
  );
}
