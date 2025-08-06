"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUserStore, getUser, getUserId } from "@/stores/userStore";

export default function AuthButton() {
  const router = useRouter();
  const { isLogin, logout } = useUserStore();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  // getState() 사용 예시
  const currentUser = getUser();
  const currentUserId = getUserId();

  console.log("Current user:", currentUser);
  console.log("Current user ID:", currentUserId);

  return (
    <div className="fixed top-4 right-4 z-50">
      {isLogin ? (
        <button
          onClick={handleLogout}
          className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
        >
          로그아웃
        </button>
      ) : (
        <Link
          href="/login"
          className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
        >
          로그인
        </Link>
      )}
    </div>
  );
}
