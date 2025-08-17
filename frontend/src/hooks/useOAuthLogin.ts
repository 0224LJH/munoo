import { useCallback } from "react";

interface OAuthLoginData {
  userId: string;
  email?: string;
  nickname?: string;
  profileImage?: string;
}

interface UseOAuthLoginOptions {
  onSuccess?: (data: OAuthLoginData) => void;
  onError?: (error: string) => void;
}

type OAuthProvider = "naver" | "kakao";

export const useOAuthLogin = (
  provider: OAuthProvider,
  options: UseOAuthLoginOptions = {}
) => {
  const { onSuccess, onError } = options;

  const handleOAuthLogin = useCallback(() => {
    const config = {
      naver: {
        clientId: process.env.NEXT_PUBLIC_NAVER_CLIENT_ID,
        authUrl: "https://nid.naver.com/oauth2.0/authorize",
        redirectUri: `${process.env.NEXT_PUBLIC_API_BASE_URL}/oauth/naver`,
        messageType: "NAVER_LOGIN_SUCCESS",
        errorType: "NAVER_LOGIN_ERROR",
      },
      kakao: {
        clientId: process.env.NEXT_PUBLIC_KAKAO_CLIENT_ID,
        authUrl: "https://kauth.kakao.com/oauth/authorize",
        redirectUri: `${process.env.NEXT_PUBLIC_API_BASE_URL}/oauth/kakao`,
        messageType: "KAKAO_LOGIN_SUCCESS",
        errorType: "KAKAO_LOGIN_ERROR",
      },
    };

    const providerConfig = config[provider];

    if (!providerConfig.clientId) {
      onError?.(`${provider} 클라이언트 ID가 설정되지 않았습니다.`);
      return;
    }

    const redirectUri = encodeURIComponent(providerConfig.redirectUri);

    const authUrl = `${providerConfig.authUrl}?response_type=code&client_id=${providerConfig.clientId}&redirect_uri=${redirectUri}`;

    // 팝업 창 크기와 위치 계산
    const width = 500;
    const height = 600;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    // 팝업 창 열기
    const popup = window.open(
      authUrl,
      `${provider}Login`,
      `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`
    );

    // 메시지 리스너 설정
    const handleMessage = (event: MessageEvent) => {
      const expectedOrigin =
        process.env.NEXT_PUBLIC_API_BASE_URL || window.location.origin;
      if (event.origin !== expectedOrigin) {
        return;
      }

      if (event.data.type === providerConfig.messageType) {
        onSuccess?.(event.data.data);
        window.removeEventListener("message", handleMessage);
        clearInterval(checkClosed);
      } else if (event.data.type === providerConfig.errorType) {
        onError?.(event.data.error);
        window.removeEventListener("message", handleMessage);
        clearInterval(checkClosed);
      }
    };

    // 기존 리스너 제거 후 새로 등록
    window.removeEventListener("message", handleMessage);
    window.addEventListener("message", handleMessage);

    // 팝업 창이 닫힐 때 체크
    const checkClosed = setInterval(() => {
      if (popup?.closed) {
        clearInterval(checkClosed);
        window.removeEventListener("message", handleMessage);
      }
    }, 1000);
  }, [provider, onSuccess, onError]);

  return handleOAuthLogin;
};
