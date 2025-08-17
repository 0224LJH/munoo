import { devError, devLog } from "@/utils/logger";
import { useCallback } from "react";

interface NaverLoginData {
  userId: string;
  email?: string;
  nickname?: string;
  profileImage?: string;
}

interface UseNaverLoginOptions {
  onSuccess?: (data: NaverLoginData) => void;
  onError?: (error: string) => void;
}

export const useNaverLogin = (options: UseNaverLoginOptions = {}) => {
  const { onSuccess, onError } = options;

  const handleNaverLogin = useCallback(() => {
    const naverClientId = process.env.NEXT_PUBLIC_NAVER_CLIENT_ID;
    const redirectUri = encodeURIComponent(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/oauth/naver`
    );
    const state = Math.random().toString(36).substring(2, 15);

    // state를 localStorage에 저장 (CSRF 방지)
    localStorage.setItem("naverState", state);

    const naverAuthUrl = `https://nid.naver.com/oauth2.0/authorize?response_type=code&client_id=${naverClientId}&redirect_uri=${redirectUri}&state=${state}`;

    // 팝업 창 크기와 위치 계산
    const width = 500;
    const height = 600;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    // 팝업 창 열기 (가운데 위치)
    const popup = window.open(
      naverAuthUrl,
      "naverLogin",
      `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`
    );

    // 팝업 창이 닫힐 때 체크
    const checkClosed = setInterval(() => {
      if (popup?.closed) {
        clearInterval(checkClosed);
        devLog("네이버 로그인 팝업이 닫혔습니다.");
      }
    }, 1000);

    // 메시지 리스너 설정
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== process.env.NEXT_PUBLIC_API_BASE_URL) return;

      if (event.data.type === "NAVER_LOGIN_SUCCESS") {
        devLog("네이버 로그인 성공:", event.data.data);
        onSuccess?.(event.data.data);
        window.removeEventListener("message", handleMessage);
      } else if (event.data.type === "NAVER_LOGIN_ERROR") {
        devError("네이버 로그인 에러:", event.data.error);
        onError?.(event.data.error);
        window.removeEventListener("message", handleMessage);
      }
    };

    window.addEventListener("message", handleMessage);
  }, [onSuccess, onError]);

  return handleNaverLogin;
};
