import { create } from "zustand";
import {
  MomentDto,
  FeedRequest,
  ReadMomentResponse,
  PaginatedMomentResponse,
} from "@/types/moment";
import {
  getMomentList,
  likeMoment,
  unlikeMoment,
  getMomentDetail,
} from "@/api/moments";
import { devError, devLog } from "@/utils/logger";
import { getUserId } from "./userStore";

interface MomentStore {
  // programId별 모먼트 데이터 캐시 (ReadMomentResponse[])
  momentsByProgram: Record<number, ReadMomentResponse[]>;
  // 개별 모먼트 상세 캐시 (momentId -> MomentDto)
  momentCache: Record<number, MomentDto>;
  loadingStates: Record<number, boolean>;
  errorStates: Record<number, string | null>;
  // 개별 모먼트 로딩 상태
  momentLoadingStates: Record<number, boolean>;
  // programId별 마지막 페이지 상태 (last)
  lastPageStates: Record<number, boolean>;

  // 액션들
  fetchMoments: (params: FeedRequest) => Promise<void>;
  fetchAllMoments: (params: Omit<FeedRequest, "page">) => Promise<void>;
  fetchMomentDetail: (
    momentId: number,
    userId?: number
  ) => Promise<MomentDto | null>;
  addMoment: (moment: MomentDto) => void;
  updateMoment: (momentId: number, updates: Partial<MomentDto>) => void;
  removeMoment: (momentId: number, programId: number) => void;
  toggleLike: (
    momentId: number,
    userId: number,
    programId: number
  ) => Promise<void>;
  updateCommentCount: (
    momentId: number,
    programId: number,
    increment?: boolean,
    setCount?: number
  ) => void;
  clearProgramMoments: (programId: number) => void;
  clearMomentCache: (momentId?: number) => void;
  clearAllCache: () => void;
}

export const useMomentStore = create<MomentStore>((set, get) => ({
  momentsByProgram: {},
  momentCache: {},
  loadingStates: {},
  errorStates: {},
  momentLoadingStates: {},
  lastPageStates: {},

  fetchMoments: async (params: FeedRequest) => {
    const { programId, page } = params;

    // 이미 로딩 중이면 중복 요청 방지
    if (get().loadingStates[programId]) return;

    // 로딩 상태 설정
    set((state) => ({
      loadingStates: { ...state.loadingStates, [programId]: true },
      errorStates: { ...state.errorStates, [programId]: null },
    }));

    try {
      const response = await getMomentList(params);

      if (response.success && response.data) {
        devLog("API 응답 성공:", response);
        devLog("응답 데이터:", response.data);

        // PaginatedMomentResponse에서 content 배열 추출
        const paginatedData: PaginatedMomentResponse = response.data;
        const momentResponses: ReadMomentResponse[] = paginatedData.content;
        devLog("momentResponses:", momentResponses);
        devLog("momentResponses 길이:", momentResponses.length);
        devLog("last:", paginatedData.last);

        // momentId들을 programId별로 저장
        set((state) => {
          const existingMoments = state.momentsByProgram[programId] || [];
          const newMoments =
            page === 1
              ? momentResponses
              : [...existingMoments, ...momentResponses];

          return {
            momentsByProgram: {
              ...state.momentsByProgram,
              [programId]: newMoments,
            },
            loadingStates: { ...state.loadingStates, [programId]: false },
            errorStates: { ...state.errorStates, [programId]: null },
          };
        });

        // last 상태를 저장
        set((state) => ({
          lastPageStates: {
            ...state.lastPageStates,
            [programId]: paginatedData.last,
          },
        }));

        /*         // last가 false이면 다음 페이지도 자동으로 불러오기
        if (!paginatedData.last) {
          const nextPage = page + 1;
          devLog(`last가 false이므로 다음 페이지(${nextPage})를 불러옵니다.`);

          // 재귀적으로 다음 페이지 호출
          const nextParams = { ...params, page: nextPage };
          setTimeout(() => {
            get().fetchMoments(nextParams);
          }, 100); // 약간의 지연을 두어 연속 요청 방지
        } */
      } else {
        // throw new Error(response.error || "모먼트를 불러오는데 실패했습니다.");
        set((state) => ({
          errorStates: {
            ...state.errorStates,
            [programId]: "데이터 불러오기 실패",
          },
          loadingStates: { ...state.loadingStates, [programId]: false },
        }));
      }
    } catch (error) {
      devError("모먼트 조회 실패:", error);
      set((state) => ({
        loadingStates: { ...state.loadingStates, [programId]: false },
        errorStates: {
          ...state.errorStates,
          [programId]:
            error instanceof Error ? error.message : "알 수 없는 오류",
        },
      }));
    }
  },

  fetchAllMoments: async (params: Omit<FeedRequest, "page">) => {
    const { programId } = params;

    // 이미 로딩 중이면 중복 요청 방지
    if (get().loadingStates[programId]) return;

    // 로딩 상태 설정
    set((state) => ({
      loadingStates: { ...state.loadingStates, [programId]: true },
      errorStates: { ...state.errorStates, [programId]: null },
    }));

    try {
      let currentPage = 1;
      let allMoments: ReadMomentResponse[] = [];
      let isLast = false;

      // last가 true가 될 때까지 모든 페이지를 불러오기
      while (!isLast) {
        const pageParams = { ...params, page: currentPage };
        devLog(`페이지 ${currentPage} 불러오는 중...`);

        const response = await getMomentList(pageParams);

        if (response.success && response.data) {
          const paginatedData: PaginatedMomentResponse = response.data;
          const momentResponses: ReadMomentResponse[] = paginatedData.content;

          devLog(
            `페이지 ${currentPage}에서 ${momentResponses.length}개의 모먼트를 받았습니다.`
          );

          allMoments = [...allMoments, ...momentResponses];
          isLast = paginatedData.last;
          currentPage++;

          // 서버 부하 방지를 위한 지연
          if (!isLast) {
            await new Promise((resolve) => setTimeout(resolve, 200));
          }
        } else {
          throw new Error(
            response.error || "모먼트를 불러오는데 실패했습니다."
          );
        }
      }

      devLog(`총 ${allMoments.length}개의 모먼트를 불러왔습니다.`);

      // 모든 모먼트를 programId별로 저장
      set((state) => ({
        momentsByProgram: {
          ...state.momentsByProgram,
          [programId]: allMoments,
        },
        loadingStates: { ...state.loadingStates, [programId]: false },
        errorStates: { ...state.errorStates, [programId]: null },
      }));
    } catch (error) {
      devError("모든 모먼트 조회 실패:", error);
      set((state) => ({
        loadingStates: { ...state.loadingStates, [programId]: false },
        errorStates: {
          ...state.errorStates,
          [programId]:
            error instanceof Error ? error.message : "알 수 없는 오류",
        },
      }));
    }
  },

  fetchMomentDetail: async (
    momentId: number,
    userId?: number
  ): Promise<MomentDto | null> => {
    // 이미 캐시되어 있으면 반환
    const cached = get().momentCache[momentId];
    if (cached) {
      return cached;
    }

    // 이미 로딩 중이면 대기
    if (get().momentLoadingStates[momentId]) {
      // 간단한 폴링으로 대기 (실제로는 더 정교한 방법 사용 가능)
      return new Promise((resolve) => {
        const checkCache = () => {
          const cached = get().momentCache[momentId];
          if (cached) {
            resolve(cached);
          } else if (!get().momentLoadingStates[momentId]) {
            resolve(null);
          } else {
            setTimeout(checkCache, 100);
          }
        };
        checkCache();
      });
    }

    // 로딩 상태 설정
    set((state) => ({
      momentLoadingStates: { ...state.momentLoadingStates, [momentId]: true },
    }));

    try {
      const userId = Number(getUserId());
      const response = await getMomentDetail(momentId, userId);

      if (response.success && response.data) {
        // 캐시에 저장
        set((state) => ({
          momentCache: { ...state.momentCache, [momentId]: response.data! },
          momentLoadingStates: {
            ...state.momentLoadingStates,
            [momentId]: false,
          },
        }));
        return response.data;
      } else {
        throw new Error(response.error || "모먼트 상세 조회에 실패했습니다.");
      }
    } catch (error) {
      devError("모먼트 상세 조회 실패:", error);
      set((state) => ({
        momentLoadingStates: {
          ...state.momentLoadingStates,
          [momentId]: false,
        },
      }));
      return null;
    }
  },

  addMoment: (moment: MomentDto) => {
    set((state) => {
      const existingMoments = state.momentsByProgram[moment.programId] || [];
      // MomentDto를 ReadMomentResponse로 변환
      const momentResponse: ReadMomentResponse = {
        momentId: moment.id,
        title: moment.title,
        content: moment.content,
        imageUrl:
          moment.imageUrls && moment.imageUrls.length > 0
            ? moment.imageUrls[0]
            : undefined,
        momentType: moment.type,
        liked: false, // 새로 생성된 모먼트는 기본적으로 좋아요 안된 상태
        likeCount: 0, // 새로 생성된 모먼트는 기본적으로 좋아요 0개
        commentCount: 0, // 새로 생성된 모먼트는 기본적으로 댓글 0개
      };

      // 중복 체크 및 제거
      const filteredMoments = existingMoments.filter(
        (m) => m.momentId !== moment.id
      );

      return {
        momentsByProgram: {
          ...state.momentsByProgram,
          [moment.programId]: [momentResponse, ...filteredMoments],
        },
        momentCache: { ...state.momentCache, [moment.id]: moment },
      };
    });
  },

  updateMoment: (momentId: number, updates: Partial<MomentDto>) => {
    set((state) => {
      const newMomentCache = { ...state.momentCache };

      // 개별 모먼트 캐시 업데이트
      if (newMomentCache[momentId]) {
        newMomentCache[momentId] = { ...newMomentCache[momentId], ...updates };
      }

      return {
        momentCache: newMomentCache,
      };
    });
  },

  removeMoment: (momentId: number, programId: number) => {
    set((state) => {
      const moments = state.momentsByProgram[programId] || [];
      const newMomentCache = { ...state.momentCache };
      delete newMomentCache[momentId];

      return {
        momentsByProgram: {
          ...state.momentsByProgram,
          [programId]: moments.filter((moment) => moment.momentId !== momentId),
        },
        momentCache: newMomentCache,
      };
    });
  },

  toggleLike: async (momentId: number, userId: number, programId: number) => {
    const state = get();
    const moment = state.momentCache[momentId];

    if (!moment) return;

    const isLiked = moment.liked;

    try {
      const response = isLiked
        ? await unlikeMoment({ momentId, userId })
        : await likeMoment({ momentId, userId });
      if (response.success === false) {
        throw new Error(`HTTP error! status: ${response.error}`);
      }
      if (response.success) {
        // 개별 모먼트 캐시 업데이트
        get().updateMoment(momentId, {
          liked: !isLiked,
          likeCount: isLiked ? moment.likeCount - 1 : moment.likeCount + 1,
        });

        // 프로그램별 모먼트 목록에서도 업데이트
        set((state) => {
          const programMoments = state.momentsByProgram[programId] || [];
          const updatedMoments = programMoments.map((m) => {
            if (m.momentId === momentId) {
              return {
                ...m,
                liked: !isLiked,
                likeCount: isLiked
                  ? (m.likeCount || 0) - 1
                  : (m.likeCount || 0) + 1,
              };
            }
            return m;
          });

          return {
            momentsByProgram: {
              ...state.momentsByProgram,
              [programId]: updatedMoments,
            },
          };
        });
      }
    } catch (error) {
      devError("좋아요 토글 실패:", error);
    }
  },

  updateCommentCount: (
    momentId: number,
    programId: number,
    increment?: boolean,
    setCount?: number
  ) => {
    set((state) => {
      const programMoments = state.momentsByProgram[programId] || [];
      // momentCache나 programMoments에서 commentCount를 찾는다
      const cacheCount = state.momentCache[momentId]?.commentCount;
      const updatedMoments = programMoments.map((m) => {
        if (m.momentId === momentId) {
          // 기존 commentCount가 undefined면 cacheCount나 0을 fallback
          let newCount =
            typeof m.commentCount === "number"
              ? m.commentCount
              : typeof cacheCount === "number"
              ? cacheCount
              : 0;
          if (typeof setCount === "number") {
            newCount = setCount;
          } else if (increment === true) {
            newCount += 1;
          } else if (increment === false) {
            newCount = Math.max(0, newCount - 1);
          }
          return {
            ...m,
            commentCount: newCount,
          };
        }
        return m;
      });

      return {
        momentsByProgram: {
          ...state.momentsByProgram,
          [programId]: updatedMoments,
        },
      };
    });
  },

  clearProgramMoments: (programId: number) => {
    set((state) => {
      const newMomentsByProgram = { ...state.momentsByProgram };
      const newLoadingStates = { ...state.loadingStates };
      const newErrorStates = { ...state.errorStates };

      delete newMomentsByProgram[programId];
      delete newLoadingStates[programId];
      delete newErrorStates[programId];

      return {
        momentsByProgram: newMomentsByProgram,
        loadingStates: newLoadingStates,
        errorStates: newErrorStates,
      };
    });
  },

  clearMomentCache: (momentId?: number) => {
    set((state) => {
      if (momentId) {
        const newMomentCache = { ...state.momentCache };
        delete newMomentCache[momentId];
        return { momentCache: newMomentCache };
      } else {
        return { momentCache: {} };
      }
    });
  },

  clearAllCache: () => {
    set({
      momentsByProgram: {},
      momentCache: {},
      loadingStates: {},
      errorStates: {},
      momentLoadingStates: {},
      lastPageStates: {},
    });
    devLog("모든 모먼트 캐시가 초기화되었습니다.");
  },
}));
