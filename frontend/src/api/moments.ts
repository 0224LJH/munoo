import {
  CreateMomentRequest,
  MomentDto,
  ReadMomentResponse,
  MomentLikeRequest,
  MomentUnlikeRequest,
  DeleteMomentRequest,
  FeedRequest,
  ReadMomentListResponse,
  SearchMomentResponse,
  PatchMomentRequest,
  PaginatedMomentResponse,
} from "@/types/moment";
import { ApiResponse } from "@/types/common";
import { devLog, devError } from "@/utils/logger";
import { apiClient, createFormData } from "@/utils/api";
import { getUserId } from "@/stores/userStore";
import { ProgramListResponse } from "@/types";

// 1. 모멘트 생성
export const createMoment = async (
  params: CreateMomentRequest
): Promise<ApiResponse<MomentDto>> => {
  try {
    const endpoint = "/api/moments";
    devLog("API 요청 URL:", endpoint);

    // 항상 FormData로 전송 (파일 유무와 관계없이)
    const formData = createFormData(params.data, params.files);

    devLog("FormData 내용:", {
      data: params.data,
      fileCount: params.files?.length || 0,
      files: params.files?.map((f) => ({
        name: f.name,
        size: f.size,
        type: f.type,
      })),
    });

    // FormData 내용을 더 자세히 로그
    devLog("FormData entries:");
    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        devLog(`${key}:`, {
          name: value.name,
          size: value.size,
          type: value.type,
        });
      } else {
        devLog(`${key}:`, value);
      }
    }

    // FormData를 실제로 전송
    const response = await apiClient.post<MomentDto>(endpoint, formData);

    devLog("FormData 응답:", response);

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

    return { success: true };
  } catch (error) {
    devError("모멘트 생성 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 2. 모멘트 목록 조회
export const getMomentList = async (
  params: FeedRequest
): Promise<ApiResponse<PaginatedMomentResponse>> => {
  try {
    const queryParams = new URLSearchParams({
      programId: params.programId.toString(),
      userId: params.userId.toString(),
      page: params.page.toString(),
    });

    // momentType이 있으면 추가
    if (params.momentType) {
      queryParams.append("momentType", params.momentType);
    }

    const endpoint = `/api/feed?${queryParams}`;
    devLog("API 요청 URL:", endpoint);

    const response = await apiClient.get<PaginatedMomentResponse>(endpoint);
    devLog("모멘트 목록 조회 응답:", response);
    devLog("응답 데이터:", response.data);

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
    devError("모멘트 목록 조회 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 3. 모멘트 상세 조회
export const getMomentDetail = async (
  momentId: number,
  userId: number
): Promise<ApiResponse<MomentDto>> => {
  try {
    const endpoint = `/api/moments/${momentId}?userId=${userId}`;

    devLog("API 요청 URL:", endpoint);

    const response = await apiClient.get<MomentDto>(endpoint);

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
    devError("모멘트 상세 조회 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 4. 모멘트 좋아요
export const likeMoment = async (
  params: MomentLikeRequest
): Promise<ApiResponse<{ message: string }>> => {
  try {
    const endpoint = `/api/moments/${params.momentId}/like/${params.userId}`;
    devLog("API 요청 URL:", endpoint);

    const response = await apiClient.post<{ message: string }>(
      endpoint,
      params
    );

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
    devError("모멘트 좋아요 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 5. 모멘트 좋아요 취소
export const unlikeMoment = async (
  params: MomentUnlikeRequest
): Promise<ApiResponse<{ message: string }>> => {
  try {
    const endpoint = `/api/moments/${params.momentId}/like/${params.userId}`;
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
    devError("모멘트 좋아요 취소 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 6. 모멘트 삭제
export const deleteMoment = async (
  params: DeleteMomentRequest
): Promise<ApiResponse<{ message: string }>> => {
  try {
    const endpoint = `/api/moments/${params.momentId}`;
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
    devError("모멘트 삭제 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 모먼트 수정
export const patchMoment = async (
  params: PatchMomentRequest
): Promise<ApiResponse<{ message: string }>> => {
  try {
    const endpoint = `/api/moments/${params.momentId}`;
    devLog("API 요청 URL:", endpoint);

    const response = await apiClient.patch<{ message: string }>(
      endpoint,
      params
    );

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
    devError("모멘트 수정 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

//모멘트 검색

const loginUserId = Number(getUserId() || 0);

function chunk<T>(arr: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );
}

export const searchMoments = async (
  keyword: string
): Promise<ApiResponse<PaginatedMomentResponse>> => {
  try {
    const q = (keyword ?? "").trim();
    if (!q) {
      // 빈 키워드는 빈 데이터로 성공 처리 (서버 정책에 맞게 바꿔도 됨)
      return {
        success: true,
        data: {
          content: [],
          pageable: {
            pageNumber: 0,
            pageSize: 10,
            offset: 0,
            paged: true,
            unpaged: false,
            sort: { empty: true, sorted: false, unsorted: true },
          },
          totalElements: 0,
          totalPages: 0,
          size: 10,
          number: 0,
          sort: { empty: true, sorted: false, unsorted: true },
          first: true,
          last: true,
          numberOfElements: 0,
          empty: true,
        },
      };
    }

    const endpoint = `/api/moments/search?keyword=${encodeURIComponent(q)}`;
    devLog("API 요청 URL:", endpoint);

    const response = await apiClient.get<PaginatedMomentResponse>(endpoint);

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
    devError("모먼트 검색 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};

// 사용자의 모멘트 목록 조회
export const getUserMoments = async (userId: number) => {
  try {
    const res = await apiClient.get(`/api/moments?userId=${userId}`);
    if (res.status === 200) {
      return res.data;
    } else {
      return [];
    }
  } catch (error) {
    throw error;
  }
};
