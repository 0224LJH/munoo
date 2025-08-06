import { getApiUrl, log } from "./config";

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

// FormData를 생성하는 헬퍼 함수
export const createFormData = (data: unknown, file?: File): FormData => {
  const formData = new FormData();

  console.log("data", data);

  // JSON 데이터를 Blob으로 변환하여 추가
  const jsonBlob = createJsonBlob(data);
  formData.append("data", jsonBlob);

  // 파일이 있는 경우 추가
  if (file) {
    formData.append("file", file, file.name);
  }

  console.log("formData", formData.get("data"));

  return formData;
};

// 기본 API 클라이언트
class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = getApiUrl("");
    // console.log('API Base URL:', this.baseUrl); // 디버깅용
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
        const { "Content-Type": _, ...headersWithoutContentType } = headers;
        requestOptions.headers = headersWithoutContentType;
        requestOptions.body = options.body;
      } else {
        // JSON 데이터인 경우 JSON.stringify로 변환
        requestOptions.body = JSON.stringify(options.body);
      }
    }

    console.log("requestOptions", requestOptions.body);
    try {
      const response = await fetch(url, requestOptions);

      const responseData: { data?: T; status: number } = {
        status: response.status,
      };

      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        responseData.data = await response.json();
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
