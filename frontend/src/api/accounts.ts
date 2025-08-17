import { useUserStore } from "@/stores/userStore";
import { LoginData, SignupData } from "@/types/user";
import { apiClient, ApiResponse, createFormData } from "@/utils/api";
import { devLog, devError } from "@/utils/logger";

// 사용자 관련 API 함수들

// 회원가입 관련 API
export const signup = async (data: SignupData, profileImage?: File) => {
  try {
    const formData = createFormData(data, profileImage);
    return await apiClient.post("/api/user/join", formData);
  } catch (error) {
    devError(error);
  }
};

// 닉네임 중복 체크
export const checkDuplicate = async (handle: string) => {
  try {
    return await apiClient.get(`/api/user/duplicate-check?handle=${handle}`);
  } catch (error) {
    devError(error);
  }
};

// 이메일 인증코드 발송
export const sendVerificationCode = async (email: string, isJoin: boolean) => {
  try {
    return await apiClient.post("/api/auth/verification-code", {
      email,
      isJoin,
    });
  } catch (error) {
    devError(error);
  }
};

// 이메일 인증코드 확인
export const verifyCode = async (code: string, email: string) => {
  try {
    return await apiClient.post(`/api/auth/verification-code/${code}`, {
      email,
    });
  } catch (error) {
    devError(error);
  }
};

export const verifyCodeForFindPassword = async (
  code: string,
  email: string
) => {
  try {
    return await apiClient.patch(`/api/user/password`, {
      email,
      code,
    });
  } catch (error) {
    devError(error);
  }
};

// 로그인
export const login = async (data: LoginData): Promise<ApiResponse> => {
  try {
    const formData = new URLSearchParams();
    formData.append("email", data.email);
    formData.append("password", data.password);
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        credentials: "include", // 쿠키 포함
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      );
    }

    const loginData = await response.json();

    devLog(loginData);

    const { login } = useUserStore.getState();
    login({ userId: loginData.userId.toString() });

    return {
      data: loginData,
      status: response.status,
    };
  } catch (error) {
    devError(error);
    throw error; // 로그인 실패 시 에러를 다시 던져서 컴포넌트에서 처리할 수 있도록 함
  }
};

// Google 로그인
export const googleLogin = async (credential: string) => {
  try {
    // 서버로 Google OAuth 토큰 전송
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/oauth/google`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // 쿠키 포함
        body: JSON.stringify({
          provider: "google",
          code: credential,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      );
    }

    const loginData = await response.json();
    devLog("Google login response:", loginData);

    return loginData;
  } catch (error) {
    devError("Google login error:", error);
    throw error;
  }
};

// Naver 로그인
export const naverLogin = async (code: string, state: string) => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/oauth/naver`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          code: code,
          provider: "naver",
          state: state,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "네이버 로그인에 실패했습니다.");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    devError("네이버 로그인 에러:", error);
    throw error;
  }
};

// Kakao 로그인
export const kakaoLogin = async (code: string, state: string) => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/oauth/kakao`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          code: code,
          provider: "kakao",
          state: state,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "카카오 로그인에 실패했습니다.");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    devError("카카오 로그인 에러:", error);
    throw error;
  }
};

// 로그아웃
export const logout = async () => {
  try {
    const response = await apiClient.post("/api/auth/logout");
    return response;
  } catch (error) {
    devError(error);
  }
};
