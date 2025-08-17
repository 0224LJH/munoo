import { Hall } from "@/types";
import { ApiResponse } from "@/types/common";
import { devLog, devError } from "@/utils/logger";
import { apiClient } from "@/utils/api";



export const getHallDetail = async (
  hallKopisId: string
): Promise<ApiResponse<Hall>> => {
  try {
    const endpoint = `api/hall/${hallKopisId}`;
    devLog("API 요청 URL:", endpoint);

    const response = await apiClient.get<Hall>(endpoint);

    if (response.status && response.status >= 400) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return { success: true, data: response.data };
  } catch (error) {
    devError("공연장 상세 조회 실패:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
};