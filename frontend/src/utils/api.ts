import { getApiUrl } from "./config";
import { devLog } from "./logger";
import { useUserStore } from "@/stores/userStore";
import { showWarningGlobal } from "./toast";

// API Response 타입
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  status?: number;
}

// API 요청 옵션
export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  headers?: Record<string, string>;
  body?: unknown;
  credentials?: RequestCredentials;
}

// JSON 데이터를 Blob으로 변환하는 헬퍼 함수
export const createJsonBlob = (data: unknown): Blob => {
  return new Blob([JSON.stringify(data)], {
    type: "application/json",
  });
};

// FormData를 생성하는 헬퍼 함수 (단일/다중 파일 지원)
export const createFormData = (
  data: unknown,
  file?: File | File[]
): FormData => {
  const formData = new FormData();

  devLog("data", data);

  // JSON 데이터를 Blob으로 변환하여 추가
  const jsonBlob = createJsonBlob(data);
  formData.append("data", jsonBlob);

  // 파일이 있는 경우 추가
  if (Array.isArray(file)) {
    devLog("다중 파일 추가:", file.length, "개");
    for (const f of file) {
      // 서버가 기대하는 필드명으로 변경 (file 또는 files)
      formData.append("file", f);
    }
  } else if (file) {
    devLog("단일 파일 추가:", file.name, file.size, file.type);
    formData.append("file", file, file.name);
  }

  // FormData 내용 상세 로깅
  devLog("=== FormData 내용 ===");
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
  devLog("===================");
 
  return formData;
};

// 기본 API 클라이언트
class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = getApiUrl("");
    // devLog('API Base URL:', this.baseUrl); // 디버깅용
  }

  // 기본 헤더 설정
  private getDefaultHeaders(): Record<string, string> {
    return {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
  }

  // API 요청 실행
  private async request<T>(
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const url = getApiUrl(endpoint);
    const method = options.method || "GET";
    const headers = {
      ...this.getDefaultHeaders(),
      ...options.headers,
    };

    const requestOptions: RequestInit = {
      method,
      headers,
      credentials: options.credentials || "include",
    };

    // body가 있는 경우 requestOptions에 추가
    if (options.body !== undefined) {
      if (options.body instanceof FormData) {
        // FormData인 경우 Content-Type 헤더를 제거 (브라우저가 자동으로 설정)
        const headersWithoutContentType = { ...headers } as Record<
          string,
          string
        >;
        delete headersWithoutContentType["Content-Type"];
        requestOptions.headers = headersWithoutContentType;
        requestOptions.body = options.body;
      } else {
        // JSON 데이터인 경우 JSON.stringify로 변환
        requestOptions.body = JSON.stringify(options.body);
      }
    }

    devLog("requestOptions body:", requestOptions.body);
    
    try {
      const response = await fetch(url, requestOptions);

      devLog("응답 status", response.status)
      devLog("📬 Headers:", response.headers);

      // 401 Unauthorized 응답 시 로그아웃 처리
      if (response.status === 401) {
        const { logout, isLogin, setSessionExpired } = useUserStore.getState();
        if (isLogin) {
          devLog("🚨 서버에서 401 응답 - 세션 만료 처리");
          setSessionExpired(true);
          logout();
          
          // 토스트 메시지 표시
          showWarningGlobal('세션이 만료되었습니다. 다시 로그인해주세요.');
          
          // 로그인 페이지로 리다이렉트
          if (typeof window !== 'undefined') {
            setTimeout(() => {
              window.location.href = '/login';
            }, 200);
          }
        }
      }

      const responseData: { data?: T; status: number } = {
        status: response.status,
      };

      const contentType = response.headers.get("content-type") || "";

      // 본문이 없는 응답(204/205) 또는 Content-Length가 0이면 파싱 생략
      if (response.status === 204 || response.status === 205) {
        return responseData;
      }

      if (contentType.includes("application/json")) {
        // 빈 바디로 인한 JSON 파싱 오류 방지
        const text = await response.text();
        if (text && text.trim().length > 0) {
          try {
            responseData.data = JSON.parse(text) as T;
          } catch (e) {
            devLog("JSON 파싱 실패, 원문 유지:", e);
          }
        }
      }

      return responseData;
    } catch (error) {
      if (
        error instanceof TypeError &&
        error.message.includes("Failed to fetch")
      ) {
        throw new Error(`네트워크 오류: 서버에 연결할 수 없습니다. (${url})`);
      }

      throw error;
    }
  }

  // GET 요청
  async get<T>(
    endpoint: string,
    options?: Omit<ApiRequestOptions, "method">
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: "GET" });
  }

  // POST 요청
  async post<T>(
    endpoint: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: "POST", body });
  }

  // PUT 요청
  async put<T>(
    endpoint: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: "PUT", body });
  }

  // DELETE 요청
  async delete<T>(
    endpoint: string,
    options?: Omit<ApiRequestOptions, "method">
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: "DELETE" });
  }

  // PATCH 요청
  async patch<T>(
    endpoint: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: "PATCH", body });
  }
}

// API 클라이언트 인스턴스
export const apiClient = new ApiClient();

// 편의 함수들
export const api = {
  get: <T>(endpoint: string) => apiClient.get<T>(endpoint),
  post: <T>(endpoint: string, body?: unknown) =>
    apiClient.post<T>(endpoint, body),
  put: <T>(endpoint: string, body?: unknown) =>
    apiClient.put<T>(endpoint, body),
  delete: <T>(endpoint: string) => apiClient.delete<T>(endpoint),
  patch: <T>(endpoint: string, body?: unknown) =>
    apiClient.patch<T>(endpoint, body),
};
