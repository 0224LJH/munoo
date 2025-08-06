import { useUserStore } from "@/stores/userStore";
import { LoginData, SignupData } from "@/types/user";
import { apiClient, ApiResponse, createFormData } from "@/utils/api";
import { GoogleLogin } from "@react-oauth/google";

// 사용자 관련 API 함수들

export const signup = async (data: SignupData, profileImage?: File) => {
  try {
    const formData = createFormData(data, profileImage);
    return await apiClient.post("/api/user/join", formData);
  } catch (error) {
    console.log(error);
  }
};

export const checkDuplicate = async (handle: string) => {
  try {
    return await apiClient.get(`/api/user/duplicate-check?handle=${handle}`);
  } catch (error) {
    console.log(error);
  }
};

export const sendVerificationCode = async (email: string, isJoin: boolean) => {
  try {
    return await apiClient.post("/api/auth/verification-code", {
      email,
      isJoin,
    });
  } catch (error) {
    console.log(error);
  }
};

export const verifyCode = async (code: string, email: string) => {
  try {
    return await apiClient.post(`/api/auth/verification-code/${code}`, {
      email,
    });
  } catch (error) {
    console.log(error);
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

    console.log(loginData);

    const { login } = useUserStore.getState();
    login({ userId: loginData.userId.toString() });

    return {
      data: loginData,
      status: response.status,
    };
  } catch (error) {
    console.log(error);
    throw error; // 로그인 실패 시 에러를 다시 던져서 컴포넌트에서 처리할 수 있도록 함
  }
};

export const googleLogin = async (credential: string) => {
  try {
    // 서버로 Google OAuth 토큰 전송
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/oauth/google`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include", // 쿠키 포함
      body: JSON.stringify({
        provider: "google",
        code: credential,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      );
    }

    const loginData = await response.json();
    console.log("Google login response:", loginData);

    return loginData;
  } catch (error) {
    console.error("Google login error:", error);
    throw error;
  }
};

export const naverLogin = async (code: string, state: string) => {
  try {
    // 서버로 네이버 OAuth 코드 전송
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/oauth/naver`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include", // 쿠키 포함
      body: JSON.stringify({
        code: code,
        provider: "naver",
        state: state,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      );
    }

    const loginData = await response.json();
    console.log("Naver login response:", loginData);

    return loginData;
  } catch (error) {
    console.error("Naver login error:", error);
    throw error;
  }
};
