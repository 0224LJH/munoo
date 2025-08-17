import { create } from "zustand";
import { Hall } from "@/types/common";
import { getHallDetail } from "@/api/halls";
import { devLog, devError } from "@/utils/logger";

interface HallState {
  halls: Record<string, Hall>;
  loadingStates: Record<string, boolean>;
  errorStates: Record<string, string | null>;
  fetchHallDetail: (hallKopisId: string) => Promise<Hall | null>;
  clearHall: (hallKopisId: string) => void;
  clearAllHalls: () => void;
}

export const useHallStore = create<HallState>((set, get) => ({
  halls: {},
  loadingStates: {},
  errorStates: {},

  fetchHallDetail: async (hallKopisId: string) => {
    const { halls, loadingStates, errorStates } = get();

    // 이미 캐시된 데이터가 있으면 반환
    if (halls[hallKopisId]) {
      devLog("캐시된 공연장 정보 사용:", hallKopisId);
      return halls[hallKopisId];
    }

    // 이미 로딩 중이면 기다리지 않고 null 반환
    if (loadingStates[hallKopisId]) {
      devLog("이미 로딩 중인 공연장:", hallKopisId);
      return null;
    }

    // 로딩 상태 설정
    set((state) => ({
      loadingStates: {
        ...state.loadingStates,
        [hallKopisId]: true,
      },
      errorStates: {
        ...state.errorStates,
        [hallKopisId]: null,
      },
    }));

    try {
      devLog("공연장 상세 정보 요청:", hallKopisId);
      const response = await getHallDetail(hallKopisId);

      if (response.success && response.data) {
        // 성공 시 캐시에 저장
        set((state) => ({
          halls: {
            ...state.halls,
            [hallKopisId]: response.data as Hall,
          },
          loadingStates: {
            ...state.loadingStates,
            [hallKopisId]: false,
          },
        }));

        devLog("공연장 정보 캐시 저장 완료:", hallKopisId);
        return response.data;
      } else {
        // 실패 시 에러 상태 저장
        set((state) => ({
          errorStates: {
            ...state.errorStates,
            [hallKopisId]:
              response.error || "공연장 정보를 가져올 수 없습니다.",
          },
          loadingStates: {
            ...state.loadingStates,
            [hallKopisId]: false,
          },
        }));

        devError("공연장 정보 요청 실패:", response.error);
        return null;
      }
    } catch (error) {
      // 에러 시 에러 상태 저장
      const errorMessage =
        error instanceof Error ? error.message : "알 수 없는 오류";
      set((state) => ({
        errorStates: {
          ...state.errorStates,
          [hallKopisId]: errorMessage,
        },
        loadingStates: {
          ...state.loadingStates,
          [hallKopisId]: false,
        },
      }));

      devError("공연장 정보 요청 중 오류:", error);
      return null;
    }
  },

  clearHall: (hallKopisId: string) => {
    set((state) => {
      const newHalls = { ...state.halls };
      const newLoadingStates = { ...state.loadingStates };
      const newErrorStates = { ...state.errorStates };

      delete newHalls[hallKopisId];
      delete newLoadingStates[hallKopisId];
      delete newErrorStates[hallKopisId];

      return {
        halls: newHalls,
        loadingStates: newLoadingStates,
        errorStates: newErrorStates,
      };
    });
  },

  clearAllHalls: () => {
    set({
      halls: {},
      loadingStates: {},
      errorStates: {},
    });
  },
}));

// 편의 함수들
export const getHallFromStore = (hallKopisId: string): Hall | null => {
  return useHallStore.getState().halls[hallKopisId] || null;
};

export const isHallLoading = (hallKopisId: string): boolean => {
  return useHallStore.getState().loadingStates[hallKopisId] || false;
};

export const getHallError = (hallKopisId: string): string | null => {
  return useHallStore.getState().errorStates[hallKopisId] || null;
};
