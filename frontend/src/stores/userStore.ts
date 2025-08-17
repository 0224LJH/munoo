import { create } from "zustand";
import { persist } from "zustand/middleware";
import { devError } from "@/utils/logger";
import { getUser as getUserApi } from "@/api/users";
import { UserInfo } from "@/types/user";

interface User {
  userId: string;
  profileImageUrl?: string;
}

interface UserStore {
  user: User | null;
  isLogin: boolean;
  hasHydrated: boolean;
  sessionExpired: boolean;
  login: (userData: User) => Promise<void>;
  logout: () => void;
  initializeAuth: () => void;
  setHasHydrated: (value: boolean) => void;
  setSessionExpired: (expired: boolean) => void;
  checkSession: () => Promise<boolean>;
  fetchAndSetProfileImage: (userId: string) => Promise<void>;
  updateProfileImageUrl: (profileImageUrl: string) => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: null,
      isLogin: false,
      hasHydrated: false,
      sessionExpired: false,

      login: async (userData: User) => {
        // zustand 상태 업데이트 (persist 미들웨어가 자동으로 localStorage에 저장)
        set({ user: userData, isLogin: true, sessionExpired: false });
        
        // 로그인 후 프로필 이미지 자동 가져오기
        try {
          const response = await getUserApi(userData.userId);
          if (response && response.status === 200 && response.data) {
            const userInfo = response.data as UserInfo;
            set({
              user: {
                ...userData,
                profileImageUrl: userInfo.profileImageUrl
              },
              isLogin: true,
              sessionExpired: false
            });
          }
        } catch (error) {
          devError('로그인 후 프로필 이미지 가져오기 실패:', error);
        }
      },

      logout: () => {
        // zustand 상태 초기화 (persist 미들웨어가 자동으로 localStorage에서 제거)
        set({ user: null, isLogin: false, sessionExpired: false });

        // 다른 스토어들의 캐시도 초기화
        import("@/stores/programStore").then(({ useProgramStore }) => {
          useProgramStore.getState().clearSubscriptionsCache();
        });

        import("@/stores/momentStore").then(({ useMomentStore }) => {
          useMomentStore.getState().clearAllCache();
        });
      },

      initializeAuth: () => {
        // persist 미들웨어가 자동으로 localStorage에서 상태를 복원하므로
        // 별도의 초기화 로직이 필요 없음
        // 이 함수는 향후 확장을 위해 유지
      },

      setHasHydrated: (value: boolean) => set({ hasHydrated: value }),

      setSessionExpired: (expired: boolean) => set({ sessionExpired: expired }),

      checkSession: async () => {
        try {
          // 간단한 세션 체크 API 호출 (예: 사용자 정보 조회)
          const response = await fetch('/api/auth/check', {
            method: 'GET',
            credentials: 'include'
          });
          
          if (response.status === 401) {
            set({ sessionExpired: true, isLogin: false, user: null });
            return false;
          }
          
          return response.ok;
        } catch (error) {
          devError('세션 체크 실패:', error);
          return false;
        }
      },

      fetchAndSetProfileImage: async (userId: string) => {
        try {
          const response = await getUserApi(userId);
          if (response && response.status === 200 && response.data) {
            const userInfo = response.data as UserInfo;
            const { user } = get();
            if (user && user.userId === userId) {
              set({
                user: {
                  ...user,
                  profileImageUrl: userInfo.profileImageUrl
                }
              });
            }
          }
        } catch (error) {
          devError('프로필 이미지 가져오기 실패:', error);
        }
      },

      updateProfileImageUrl: (profileImageUrl: string) => {
        const { user } = get();
        if (user) {
          set({
            user: {
              ...user,
              profileImageUrl
            }
          });
        }
      },
    }),
    {
      name: "user", // localStorage 키 이름
      partialize: (state) => ({ user: state.user, isLogin: state.isLogin }), // 저장할 상태만 선택
      onRehydrateStorage: () => (state, error) => {
        if (!error && state) {
          state.setHasHydrated(true);
        }
      },
    }
  )
);

// 편의를 위한 직접 접근 함수들
export const getUser = () => useUserStore.getState().user;
export const getIsLoggedIn = () => useUserStore.getState().isLogin;
export const getUserId = () => useUserStore.getState().user?.userId;
export const getUserProfileImageUrl = () => useUserStore.getState().user?.profileImageUrl;
