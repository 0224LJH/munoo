import {
  ProgramListRequestParams,
  ProgramListResponse,
  ProgramDetailResponse,
  SearchProgramResponse,
  RecommendProgramResponse,
  ProgramSubscribeRequestParams,
  ProgramHallResponse,
} from "@/types/program";
import { ApiResponse } from "@/types/common";
import { devLog, devError } from "@/utils/logger";
import { apiClient } from "@/utils/api";

// 1. 프로그램 리스트 조회
export const getProgramList = async (
  params: ProgramListRequestParams = {}
): Promise<ApiResponse<ProgramListResponse>> => {
  try {
    const queryParams = new URLSearchParams();

    if (params.userId) queryParams.append("userId", params.userId.toString());
    if (params.groupId)
      queryParams.append("groupId", params.groupId.toString());
    if (params.page) queryParams.append("page", params.page.toString());
    if (params.size) queryParams.append("size", params.size.toString());
    if (params.onlyActive !== undefined)
      queryParams.append("onlyActive", params.onlyActive.toString());

    const endpoint = `/api/program?${queryParams}`;
    devLog("API 요청 URL:", endpoint);

    const response = await apiClient.get<ProgramListResponse>(endpoint);

    devLog("api get 응답", response);

    if (response.status === 401 || response.status === 403) {
      devError("인증 실패 - 로그인이 필요합니다.");
      return {
        success: false,
        error: "로그인이 필요합니다. 다시 로그인해주세요.",
      };
    }

    if (response.status && response.status >= 400) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return { success: true, data: response.data };
  } catch (error) {
    devError("프로그램 리스트 조회 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 2. 프로그램 상세 조회
export const getProgramDetail = async (
  programId: number
): Promise<ApiResponse<ProgramDetailResponse>> => {
  try {
    const endpoint = `/api/program/${programId}`;
    devLog("API 요청 URL:", endpoint);

    const response = await apiClient.get<ProgramDetailResponse>(endpoint);

    if (response.status === 401 || response.status === 403) {
      devError("인증 실패 - 로그인이 필요합니다.");
      return {
        success: false,
        error: "로그인이 필요합니다. 다시 로그인해주세요.",
      };
    }

    if (response.status && response.status >= 400) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return { success: true, data: response.data };
  } catch (error) {
    devError("프로그램 상세 조회 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 3. 프로그램 검색
export const searchPrograms = async (
  keyword: string
): Promise<ApiResponse<SearchProgramResponse>> => {
  try {
    const queryParams = new URLSearchParams({ keyword });
    const endpoint = `/api/program/search?${queryParams}`;
    devLog("API 요청 URL:", endpoint);

    const response = await apiClient.get<SearchProgramResponse>(endpoint);

    if (response.status === 401 || response.status === 403) {
      devError("인증 실패 - 로그인이 필요합니다.");
      return {
        success: false,
        error: "로그인이 필요합니다. 다시 로그인해주세요.",
      };
    }

    if (response.status && response.status >= 400) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return { success: true, data: response.data };
  } catch (error) {
    devError("프로그램 검색 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 4. 프로그램 추천
export const getRecommendedPrograms = async (
  page: number = 0,
  size: number = 10
): Promise<ApiResponse<RecommendProgramResponse>> => {
  try {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    });

    const endpoint = `/api/program/recommendation?${queryParams}`;
    devLog("API 요청 URL:", endpoint);

    const response = await apiClient.get<RecommendProgramResponse>(endpoint);

    if (response.status === 401 || response.status === 403) {
      devError("인증 실패 - 로그인이 필요합니다.");
      return {
        success: false,
        error: "로그인이 필요합니다. 다시 로그인해주세요.",
      };
    }

    if (response.status && response.status >= 400) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return { success: true, data: response.data };
  } catch (error) {
    devError("프로그램 추천 조회 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 5. 현재 사용자가 구독한 프로그램 리스트 조회
export const getCurrentUserSubscribedPrograms = async (
  page: number = 0,
  size: number = 20
): Promise<ApiResponse<ProgramListResponse>> => {
  try {
    // isLogin과 getUserId 함수는 /api/user.ts에서 가져올 예정
    const { getIsLoggedIn, getUserId } = await import("@/stores/userStore");

    // 임시로 하드코딩된 사용자 ID 사용 (실제로는 getUserId() 사용)
    const userId = getUserId();

    const params: ProgramListRequestParams = {
      userId: Number(userId),
      page,
      size,
      onlyActive: false, // 활성 구독만 조회
    };

    return await getProgramList(params);
  } catch (error) {
    devError("구독한 프로그램 리스트 조회 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 6. 프로그램 구독
export const subscribeToProgram = async (
  params: ProgramSubscribeRequestParams
): Promise<ApiResponse<{ message: string }>> => {
  try {
    const { programId, userId } = params;
    const endpoint = `/api/program/subscription/${programId}?userId=${userId}`;
    devLog("API 요청 URL:", endpoint);

    const response = await apiClient.post<{ message: string }>(endpoint);

    if (response.status === 401 || response.status === 403) {
      devError("인증 실패 - 로그인이 필요합니다.");
      return {
        success: false,
        error: "로그인이 필요합니다. 다시 로그인해주세요.",
      };
    }

    if (response.status && response.status >= 400) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return { success: true, data: response.data };
  } catch (error) {
    devError("프로그램 구독 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 7. 프로그램 구독 취소
export const unsubscribeFromProgram = async (
  params: ProgramSubscribeRequestParams
): Promise<ApiResponse<{ message: string }>> => {
  try {
    const { programId, userId } = params;

    const endpoint = `/api/program/subscription/${programId}?userId=${userId}`;
    devLog("API 요청 URL:", endpoint);

    const response = await apiClient.delete<{ message: string }>(endpoint);

    if (response.status === 401 || response.status === 403) {
      devError("인증 실패 - 로그인이 필요합니다.");
      return {
        success: false,
        error: "로그인이 필요합니다. 다시 로그인해주세요.",
      };
    }

    if (response.status && response.status >= 400) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return { success: true, data: response.data };
  } catch (error) {
    devError("프로그램 구독 취소 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 인기 프로그램 조회

export const getHotPrograms = async (
  params: ProgramListRequestParams = {}
): Promise<ApiResponse<ProgramListResponse>> => {
  try {
    const queryParams = new URLSearchParams();

    if (params.userId) queryParams.append("userId", params.userId.toString());
    if (params.groupId)
      queryParams.append("groupId", params.groupId.toString());
    if (params.page) queryParams.append("page", params.page.toString());
    if (params.size) queryParams.append("size", params.size.toString());
    if (params.onlyActive !== undefined)
      queryParams.append("onlyActive", params.onlyActive.toString());

    const qs = queryParams.toString();
    const endpoint = `/api/program/hot${qs ? `?${qs}` : ""}`;

    devLog("API 요청 URL:", endpoint);

    const response = await apiClient.get<ProgramListResponse>(endpoint);

    if (response.status === 401 || response.status === 403) {
      devError("인증 실패 - 로그인이 필요합니다.");
      return {
        success: false,
        error: "로그인이 필요합니다. 다시 로그인해주세요.",
      };
    }

    if (response.status && response.status >= 400) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return { success: true, data: response.data };
  } catch (error) {
    devError("핫 프로그램 리스트 조회 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 사용자별 프로그램 조회

export type UserHotProgramParams = Omit<
  ProgramListRequestParams,
  "groupId" | "userId" | "totalPages"
> & {
  userId: number;
};

export const getUserHotPrograms = async (
  params: UserHotProgramParams
): Promise<ApiResponse<ProgramListResponse>> => {
  try {
    const { userId, page, size, onlyActive } = params;

    const query = new URLSearchParams();
    if (page !== undefined) query.append("page", String(page));
    if (size !== undefined) query.append("size", String(size));
    if (onlyActive !== undefined)
      query.append("onlyActive", String(onlyActive));

    const qs = query.toString();
    const endpoint = `/api/program/recommend/user/${userId}${
      qs ? `?${qs}` : ""
    }`;

    devLog("API 요청 URL:", endpoint);

    const res = await apiClient.get<ProgramListResponse>(endpoint);

    if (res.status === 401 || res.status === 403) {
      devError("인증 실패 - 로그인이 필요합니다.");
      return {
        success: false,
        error: "로그인이 필요합니다. 다시 로그인해주세요.",
      };
    }
    if (res.status && res.status >= 400) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    return { success: true, data: res.data };
  } catch (err) {
    devError("사용자 맞춤 핫 프로그램 조회 실패:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "알 수 없는 오류",
    };
  }
};

// 지도 검색

export const getDateSearchResult = async (
  startDate: string,
  endDate: string
): Promise<ApiResponse<ProgramHallResponse[]>> => {
  try {
    const endpoint = `/api/program/search/date?startDate=${encodeURIComponent(
      startDate
    )}&endDate=${encodeURIComponent(endDate)}`;

    devLog("API 요청 URL:", endpoint);

    const res = await apiClient.get<ProgramHallResponse[]>(endpoint);

    if (res.status === 401 || res.status === 403) {
      devError("인증 실패 - 로그인이 필요합니다.");
      return {
        success: false,
        error: "로그인이 필요합니다. 다시 로그인해주세요.",
      };
    }

    if (res.status && res.status >= 400) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    return { success: true, data: res.data };
  } catch (error) {
    devError("날짜 검색 API 호출 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 사용자 구독 프로그램 조회(로그인 유저가 아닌 다른 사람의 구독)
export const getUserSubscribedPrograms = async (userId: number) => {
  try {
    const response = await getProgramList({ userId });
    if (response.success) {
      return response.data;
    }
    return null;
  } catch (error) {
    devError(error);
  }
};

// 8. 프로그램 구독 상태 확인
/* export const checkProgramSubscription = async (
  programId: number
): Promise<ApiResponse<{ isSubscribed: boolean }>> => {
  try {
    const endpoint = `/api/program/${programId}/subscription-status`;
    devLog("API 요청 URL:", endpoint);

    const response = await api.get<{ isSubscribed: boolean }>(endpoint);

    if (response.status === 401 || response.status === 403) {
      devError("인증 실패 - 로그인이 필요합니다.");
      return {
        success: false,
        error: "로그인이 필요합니다. 다시 로그인해주세요.",
      };
    }

    if (response.status && response.status >= 400) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return { success: true, data: response.data };
  } catch (error) {
    devError("프로그램 구독 상태 확인 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
}; */
