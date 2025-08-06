import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  userId: string;
}

interface UserStore {
  user: User | null;
  isLogin: boolean;
  login: (userData: User) => void;
  logout: () => void;
  initializeAuth: () => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: null,
      isLogin: false,

      login: (userData: User) => {
        // zustand 상태 업데이트 (persist 미들웨어가 자동으로 localStorage에 저장)
        set({ user: userData, isLogin: true });
      },

      logout: () => {
        // zustand 상태 초기화 (persist 미들웨어가 자동으로 localStorage에서 제거)
        set({ user: null, isLogin: false });
      },

      initializeAuth: () => {
        // persist 미들웨어가 자동으로 localStorage에서 상태를 복원하므로
        // 별도의 초기화 로직이 필요 없음
        // 이 함수는 향후 확장을 위해 유지
      },
    }),
    {
      name: "user", // localStorage 키 이름
      partialize: (state) => ({ user: state.user, isLogin: state.isLogin }), // 저장할 상태만 선택
    }
  )
);

// 편의를 위한 직접 접근 함수들
export const getUser = () => useUserStore.getState().user;
export const getIsLoggedIn = () => useUserStore.getState().isLogin;
export const getUserId = () => useUserStore.getState().user?.userId;
