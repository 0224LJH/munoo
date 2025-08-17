"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getApiUrl } from "@/utils/config";
import { devError, devLog } from "@/utils/logger";

export default function NaverOAuthModal() {
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleNaverCallback = async () => {
      const code = searchParams.get("code");
      const state = searchParams.get("state");
      const error = searchParams.get("error");

      // 에러가 있는 경우
      if (error) {
        devError("네이버 로그인 에러:", error);
        setError("네이버 로그인에 실패했습니다.");
        setIsLoading(false);
        // 부모 창에 에러 메시지 전송
        if (window.opener) {
          window.opener.postMessage(
            {
              type: "NAVER_LOGIN_ERROR",
              error: error || "알 수 없는 오류",
            },
            `${process.env.NEXT_PUBLIC_API_BASE_URL || window.location.origin}`
          );
        }
        setTimeout(() => {
          window.close();
        }, 2000);
        return;
      }

      // 필수 파라미터가 없는 경우
      if (!code || !state) {
        devError("필수 파라미터가 없습니다.");
        setError("로그인 정보가 올바르지 않습니다.");
        setIsLoading(false);
        // 부모 창에 에러 메시지 전송
        if (window.opener) {
          window.opener.postMessage(
            {
              type: "NAVER_LOGIN_ERROR",
              error: "필수 파라미터 누락",
            },
            `${process.env.NEXT_PUBLIC_API_BASE_URL || window.location.origin}`
          );
        }
        setTimeout(() => {
          window.close();
        }, 2000);
        return;
      }

      // 상태 검증 (CSRF 방지)
      try {
        const storedState = sessionStorage.getItem('oauth_state');
        if (!storedState || storedState !== state) {
          devError("state 값이 일치하지 않습니다.");
          setError("로그인 정보가 올바르지 않습니다.");
          setIsLoading(false);
          if (window.opener) {
            window.opener.postMessage(
              {
                type: "NAVER_LOGIN_ERROR",
                error: "state 검증 실패",
              },
              `${process.env.NEXT_PUBLIC_API_BASE_URL || window.location.origin}`
            );
          }
          setTimeout(() => {
            window.close();
          }, 2000);
          return;
        }
      } catch {}

      try {
        // 서버에 네이버 로그인 요청
        const response = await fetch(getApiUrl("/api/auth/oauth/naver"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include", // 쿠키 포함
          body: JSON.stringify({
            code: code,
            provider: "naver",
          }),
        });

        if (response.ok) {
          const data = await response.json();
          devLog("네이버 로그인 성공:", data);

          // 부모 창에 로그인 성공 메시지 전송
          if (window.opener) {
            window.opener.postMessage(
              { type: "NAVER_LOGIN_SUCCESS", data: data },
              `${process.env.NEXT_PUBLIC_API_BASE_URL || window.location.origin}`
            );
          }

          // 성공 메시지 표시 후 팝업 창 닫기
          setIsLoading(false);
          setTimeout(() => {
            window.close();
          }, 1000);
        } else {
          const errorData = await response.json();
          devError("서버 에러:", errorData);

          // 부모 창에 에러 메시지 전송
          if (window.opener) {
            window.opener.postMessage(
              {
                type: "NAVER_LOGIN_ERROR",
                error: errorData.error || "알 수 없는 오류",
              },
              `${process.env.NEXT_PUBLIC_API_BASE_URL || window.location.origin}`
            );
          }

          setError(
            `네이버 로그인 실패: ${errorData.error || "알 수 없는 오류"}`
          );
          setIsLoading(false);
          setTimeout(() => {
            window.close();
          }, 2000);
        }
      } catch (error) {
        devError("네이버 로그인 처리 중 오류:", error);

        // 부모 창에 에러 메시지 전송
        if (window.opener) {
          window.opener.postMessage(
            {
              type: "NAVER_LOGIN_ERROR",
              error: "로그인 처리 중 오류가 발생했습니다.",
            },
            `${process.env.NEXT_PUBLIC_API_BASE_URL || window.location.origin}`
          );
        }

        setError("로그인 처리 중 오류가 발생했습니다.");
        setIsLoading(false);
        setTimeout(() => {
          window.close();
        }, 2000);
      }
    };

    handleNaverCallback();
  }, [searchParams]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white shadow-2xl max-w-md w-full mx-4 overflow-hidden min-h-screen min-w-screen flex flex-col">
        {/* 헤더 */}
        <div className="px-6 py-4 flex-shrink-0">
          <div className="flex items-center justify-center">
            <h2 className="text-xl font-bold text-dark">네이버 로그인</h2>
          </div>
        </div>

        {/* 컨텐츠 */}
        <div className="flex-1 flex flex-col items-center justify-center px-8 py-12 text-center">
          {isLoading ? (
            <>
              <div className="relative mb-6">
                {/* 메인 로딩 스피너 */}
                <div className="w-16 h-16 border-4 border-green-200 border-t-green-500 rounded-full animate-spin mx-auto"></div>
              </div>

              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                로그인 처리 중
              </h3>
              <p className="text-gray-600 mb-6">
                네이버 계정 정보를 확인하고 있습니다
              </p>
            </>
          ) : error ? (
            <>
              <div className="relative mb-6">
                {/* 에러 아이콘 */}
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                  <svg
                    className="w-8 h-8 text-red-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-red-600 mb-2">
                로그인 실패
              </h3>
              <p className="text-gray-600 mb-6">{error}</p>
            </>
          ) : (
            <>
              <div className="relative mb-6">
                {/* 성공 아이콘 */}
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <svg
                    className="w-8 h-8 text-green-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-green-600 mb-2">
                로그인 성공
              </h3>
              <p className="text-gray-600 mb-6">
                네이버 로그인이 완료되었습니다
              </p>
            </>
          )}
        </div>

        {/* 푸터 */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex-shrink-0">
          <p className="text-xs text-gray-500 text-center">
            {isLoading
              ? "잠시만 기다려주세요. 곧 완료됩니다."
              : "창이 자동으로 닫힙니다."}
          </p>
        </div>
      </div>
    </div>
  );
}
