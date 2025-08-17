import { create } from "zustand";
import {
  getProgramDetail as getProgramDetailApi,
  getCurrentUserSubscribedPrograms,
} from "@/api/programs";
import { ProgramDetailResponse } from "@/types/program";
import { devError, devLog } from "@/utils/logger";
import { getUserId } from "@/stores/userStore";
import type { Artist } from "@/types";

// 구독한 프로그램의 상세 정보를 포함한 타입
export interface UserSubscription {
  id: number;
  programGroupId: number;
  programGroupName: string;
  hallKopisId: string;
  hallName: string;
  name: string;
  startDate: string;
  endDate: string;
  runtime?: number;
  ageLimit: string;
  posterUrl: string;
  thumbnailUrl: string;
  optimizedThumbnailUrl?: string; // 최적화된 썸네일 URL
  artists: Artist[];
  infoImages: {
    imageUrls: string[];
  };
}

interface ProgramStoreState {
  userSubscriptions: UserSubscription[];
  programDetailResponse: ProgramDetailResponse | null;
  isLoading: boolean;
  error: string | null;
  isSubscriptionsLoaded: boolean;
  // 구독 상태 변경 중인 프로그램 ID들을 추적
  subscriptionLoadingStates: Record<number, boolean>;
  // 현재 선택된 프로그램 ID
  selectedProgramId: number | null;
  getUserSubscriptions: () => Promise<void>;
  getUserSubscriptionsBy: (userId: string) => Promise<void>;
  getProgramDetail: (programId: number) => Promise<void>;
  updateSubscription: (
    programId: number,
    isSubscribed: boolean
  ) => Promise<void>;
  // 낙관적 업데이트를 위한 함수들
  optimisticSubscribe: (
    programId: number,
    programData?: Partial<UserSubscription>
  ) => void;
  optimisticUnsubscribe: (programId: number) => void;
  // 구독 상태 롤백 함수
  rollbackSubscription: (programId: number, wasSubscribed: boolean) => void;
  clearSubscriptionsCache: () => void;
  // 선택된 프로그램 관리 함수들
  setSelectedProgramId: (programId: number | null) => void;
  getSelectedProgramId: () => number | null;
}

export const useProgramStore = create<ProgramStoreState>((set, get) => ({
  userSubscriptions: [],
  programDetailResponse: null,
  isLoading: false,
  error: null,
  isSubscriptionsLoaded: false,
  subscriptionLoadingStates: {},
  selectedProgramId: (() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("selectedProgramId");
      return saved ? Number(saved) : null;
    }
    return null;
  })(),

  getUserSubscriptions: async () => {
    // 이미 로드된 데이터가 있으면 재요청하지 않음
    if (get().isSubscriptionsLoaded && get().userSubscriptions.length > 0) {
      devLog("이미 로드된 구독 데이터를 사용합니다.");
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const userId = getUserId();
      if (!userId) {
        set({ error: "로그인된 사용자가 없습니다.", isLoading: false });
        return;
      }

      // 1. 구독한 프로그램 목록 가져오기
      const subscriptionsRes = await getCurrentUserSubscribedPrograms();
      if (!subscriptionsRes.success || !subscriptionsRes.data) {
        set({
          error:
            subscriptionsRes.error ||
            "구독 프로그램 목록을 불러오지 못했습니다.",
          isLoading: false,
        });
        return;
      }

      const subscriptionsList = subscriptionsRes.data.content;
      devLog("구독한 프로그램 목록:", subscriptionsList);

      // 2. 각 프로그램의 상세 정보 가져오기
      const userSubscriptions: UserSubscription[] = [];

      for (const program of subscriptionsList) {
        try {
          const detailRes = await getProgramDetailApi(program.id);
          if (detailRes.success && detailRes.data) {
            const subscription: UserSubscription = {
              id: program.id,
              programGroupId: program.programGroupId,
              programGroupName: program.programGroupName,
              hallKopisId: detailRes.data.programDto.hallKopisId,
              hallName: program.hallName,
              name: program.name,
              startDate: detailRes.data.programDto.startDate,
              endDate: detailRes.data.programDto.endDate,
              runtime: detailRes.data.programDto.runtime,
              ageLimit: program.ageLimit,
              posterUrl: detailRes.data.programDto.posterUrl,
              thumbnailUrl:
                detailRes.data.programDto.thumbnailUrl ?? program.thumbnailUrl,
              optimizedThumbnailUrl: undefined, // API에서 아직 제공하지 않음
              artists: detailRes.data.artists,
              infoImages: detailRes.data.infoImages,
            };
            userSubscriptions.push(subscription);
          }
        } catch (error) {
          devError(`프로그램 ${program.id} 상세 정보 조회 실패:`, error);
          // 상세 정보를 못 가져와도 기본 정보라도 저장
          const basicSubscription: UserSubscription = {
            id: program.id,
            programGroupId: program.programGroupId,
            programGroupName: program.programGroupName,
            hallKopisId: "",
            hallName: program.hallName,
            name: program.name,
            startDate: "",
            endDate: "",
            runtime: 0,
            ageLimit: program.ageLimit,
            posterUrl: program.thumbnailUrl || "",
            thumbnailUrl: program.thumbnailUrl,
            optimizedThumbnailUrl: undefined,
            artists: [],
            infoImages: { imageUrls: [] },
          };
          userSubscriptions.push(basicSubscription);
        }
      }

      set({
        userSubscriptions,
        isLoading: false,
        isSubscriptionsLoaded: true,
      });
      devLog("사용자 구독 데이터 로드 완료:", userSubscriptions);
    } catch (error) {
      devError("구독 프로그램 목록 조회 실패:", error);
      set({
        error:
          error instanceof Error
            ? error.message
            : "알 수 없는 오류가 발생했습니다.",
        isLoading: false,
      });
    }
  },
  getUserSubscriptionsBy: async (targetUserId: string) => {
    set({ isLoading: true, error: null });
    try {
      const { getProgramList } = await import("@/api/programs");
      const res = await getProgramList({
        userId: Number(targetUserId),
        page: 0,
        size: 20,
        onlyActive: false,
      });
      if (!res.success || !res.data) {
        set({
          error: res.error || "구독 프로그램 목록을 불러오지 못했습니다.",
          isLoading: false,
        });
        return;
      }
      const subscriptionsList = res.data.content;
      const userSubscriptions: UserSubscription[] = [];
      for (const program of subscriptionsList) {
        try {
          const detailRes = await getProgramDetailApi(program.id);
          if (detailRes.success && detailRes.data) {
            userSubscriptions.push({
              id: program.id,
              programGroupId: program.programGroupId,
              programGroupName: program.programGroupName,
              hallKopisId: detailRes.data.programDto.hallKopisId,
              hallName: program.hallName,
              name: program.name,
              startDate: detailRes.data.programDto.startDate,
              endDate: detailRes.data.programDto.endDate,
              runtime: detailRes.data.programDto.runtime,
              ageLimit: program.ageLimit,
              posterUrl: detailRes.data.programDto.posterUrl,
              thumbnailUrl:
                detailRes.data.programDto.thumbnailUrl ?? program.thumbnailUrl,
              optimizedThumbnailUrl: undefined,
              artists: detailRes.data.artists,
              infoImages: detailRes.data.infoImages,
            });
          }
        } catch (error) {
          const basicSubscription: UserSubscription = {
            id: program.id,
            programGroupId: program.programGroupId,
            programGroupName: program.programGroupName,
            hallKopisId: "",
            hallName: program.hallName,
            name: program.name,
            startDate: "",
            endDate: "",
            runtime: 0,
            ageLimit: program.ageLimit,
            posterUrl: program.thumbnailUrl || "",
            thumbnailUrl: program.thumbnailUrl,
            optimizedThumbnailUrl: undefined,
            artists: [],
            infoImages: { imageUrls: [] },
          };
          userSubscriptions.push(basicSubscription);
        }
      }
      set({ userSubscriptions, isLoading: false, isSubscriptionsLoaded: true });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "알 수 없는 오류",
        isLoading: false,
      });
    }
  },
  getProgramDetail: async (programId: number) => {
    set({ isLoading: true, error: null });
    try {
      const res = await getProgramDetailApi(programId);
      if (res.success && res.data) {
        set({ programDetailResponse: res.data, isLoading: false });
        devLog("프로그램 상세 정보 로드 성공:", res.data);
      } else {
        set({
          error: res.error || "프로그램 정보를 불러오지 못했습니다.",
          isLoading: false,
        });
      }
    } catch (error) {
      devError("프로그램 정보 조회 실패:", error);
      set({
        error:
          error instanceof Error
            ? error.message
            : "알 수 없는 오류가 발생했습니다.",
        isLoading: false,
      });
    }
  },
  updateSubscription: async (programId: number, isSubscribed: boolean) => {
    try {
      if (isSubscribed) {
        // 구독 추가 - 해당 프로그램의 상세 정보를 가져와서 추가
        const detailRes = await getProgramDetailApi(programId);
        if (detailRes.success && detailRes.data) {
          const newSubscription: UserSubscription = {
            id: programId,
            programGroupId: detailRes.data.programDto.programGroupId,
            programGroupName: detailRes.data.programDto.programGroupName,
            hallKopisId: detailRes.data.programDto.hallKopisId,
            hallName: detailRes.data.programDto.hallName,
            name: detailRes.data.programDto.name,
            startDate: detailRes.data.programDto.startDate,
            endDate: detailRes.data.programDto.endDate,
            runtime: detailRes.data.programDto.runtime,
            ageLimit: detailRes.data.programDto.ageLimit,
            posterUrl: detailRes.data.programDto.posterUrl,
            thumbnailUrl:
              detailRes.data.programDto.thumbnailUrl ??
              detailRes.data.programDto.posterUrl,
            optimizedThumbnailUrl: undefined, // API에서 아직 제공하지 않음
            artists: detailRes.data.artists,
            infoImages: detailRes.data.infoImages,
          };

          set((state) => ({
            userSubscriptions: [...state.userSubscriptions, newSubscription],
          }));
          devLog("프로그램 구독 추가:", newSubscription);
        }
      } else {
        // 구독 취소 - 해당 프로그램을 목록에서 제거
        set((state) => ({
          userSubscriptions: state.userSubscriptions.filter(
            (subscription) => subscription.id !== programId
          ),
        }));
        devLog("프로그램 구독 취소:", programId);

        // 구독 취소 이벤트 발생
        if (typeof window !== "undefined") {
          const subscriptionCancelledEvent = new CustomEvent(
            "subscriptionCancelled",
            {
              detail: { programId },
            }
          );
          window.dispatchEvent(subscriptionCancelledEvent);
        }
      }
    } catch (error) {
      devError("구독 상태 업데이트 실패:", error);
    }
  },
  // 낙관적 구독 추가
  optimisticSubscribe: (
    programId: number,
    programData?: Partial<UserSubscription>
  ) => {
    set((state) => {
      // 이미 구독 중인지 확인
      const isAlreadySubscribed = state.userSubscriptions.some(
        (sub) => sub.id === programId
      );

      if (isAlreadySubscribed) {
        return state; // 이미 구독 중이면 변경하지 않음
      }

      // 기본 구독 데이터 생성 (프로그램 상세 정보가 없는 경우)
      const basicSubscription: UserSubscription = {
        id: programId,
        programGroupId: programData?.programGroupId || 0,
        programGroupName: programData?.programGroupName || "",
        hallKopisId: programData?.hallKopisId || "",
        hallName: programData?.hallName || "",
        name: programData?.name || "",
        startDate: programData?.startDate || "",
        endDate: programData?.endDate || "",
        runtime: programData?.runtime || 0,
        ageLimit: programData?.ageLimit || "",
        posterUrl: programData?.posterUrl || "",
        thumbnailUrl: programData?.thumbnailUrl || "",
        optimizedThumbnailUrl: programData?.optimizedThumbnailUrl,
        artists: programData?.artists || [],
        infoImages: programData?.infoImages || { imageUrls: [] },
      };

      return {
        userSubscriptions: [...state.userSubscriptions, basicSubscription],
        subscriptionLoadingStates: {
          ...state.subscriptionLoadingStates,
          [programId]: true,
        },
      };
    });
    devLog("낙관적 구독 추가:", programId);
  },
  // 낙관적 구독 취소
  optimisticUnsubscribe: (programId: number) => {
    set((state) => ({
      userSubscriptions: state.userSubscriptions.filter(
        (subscription) => subscription.id !== programId
      ),
      subscriptionLoadingStates: {
        ...state.subscriptionLoadingStates,
        [programId]: true,
      },
    }));
    devLog("낙관적 구독 취소:", programId);
  },
  // 구독 상태 롤백
  rollbackSubscription: (programId: number, wasSubscribed: boolean) => {
    set((state) => {
      const newLoadingStates = { ...state.subscriptionLoadingStates };
      delete newLoadingStates[programId];

      if (wasSubscribed) {
        // 원래 구독 상태였으면 다시 추가 (기본 정보만)
        const basicSubscription: UserSubscription = {
          id: programId,
          programGroupId: 0,
          programGroupName: "",
          hallKopisId: "",
          hallName: "",
          name: "",
          startDate: "",
          endDate: "",
          runtime: 0,
          ageLimit: "",
          posterUrl: "",
          thumbnailUrl: "",
          optimizedThumbnailUrl: undefined,
          artists: [],
          infoImages: { imageUrls: [] },
        };
        return {
          userSubscriptions: [...state.userSubscriptions, basicSubscription],
          subscriptionLoadingStates: newLoadingStates,
        };
      } else {
        // 원래 구독하지 않은 상태였으면 제거
        return {
          userSubscriptions: state.userSubscriptions.filter(
            (subscription) => subscription.id !== programId
          ),
          subscriptionLoadingStates: newLoadingStates,
        };
      }
    });
    devLog("구독 상태 롤백:", programId, wasSubscribed);
  },
  clearSubscriptionsCache: () => {
    set({
      userSubscriptions: [],
      isSubscriptionsLoaded: false,
      error: null,
      subscriptionLoadingStates: {},
    });
    devLog("구독 데이터 캐시가 초기화되었습니다.");
  },
  // 선택된 프로그램 ID 설정
  setSelectedProgramId: (programId: number | null) => {
    set({ selectedProgramId: programId });

    // localStorage에 저장
    if (typeof window !== "undefined") {
      if (programId !== null) {
        localStorage.setItem("selectedProgramId", programId.toString());
      } else {
        localStorage.removeItem("selectedProgramId");
      }
    }

    devLog("선택된 프로그램 ID 변경:", programId);
  },
  // 선택된 프로그램 ID 가져오기
  getSelectedProgramId: () => {
    return get().selectedProgramId;
  },
}));

export const getUserSubscriptions = () =>
  useProgramStore.getState().userSubscriptions;

export const getProgramDetailFromStore = () =>
  useProgramStore.getState().programDetailResponse;

export const getUpdateSubscription = () =>
  useProgramStore.getState().updateSubscription;

export const getOptimisticSubscribe = () =>
  useProgramStore.getState().optimisticSubscribe;

export const getOptimisticUnsubscribe = () =>
  useProgramStore.getState().optimisticUnsubscribe;

export const getRollbackSubscription = () =>
  useProgramStore.getState().rollbackSubscription;

export const getSubscriptionLoadingState = (programId: number) =>
  useProgramStore.getState().subscriptionLoadingStates[programId] || false;
