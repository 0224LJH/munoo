"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

export default function NaverOAuthCallback() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const handleNaverCallback = async () => {
      const code = searchParams.get("code");
      const state = searchParams.get("state");
      const error = searchParams.get("error");

      // 에러가 있는 경우
      if (error) {
        console.error("네이버 로그인 에러:", error);
        alert("네이버 로그인에 실패했습니다.");
        window.close();
        return;
      }

      // 필수 파라미터가 없는 경우
      if (!code || !state) {
        console.error("필수 파라미터가 없습니다.");
        alert("로그인 정보가 올바르지 않습니다.");
        window.close();
        return;
      }

      // CSRF 방지를 위한 state 검증
      const savedState = localStorage.getItem("naverState");
      if (state !== savedState) {
        console.error("State 불일치");
        alert("보안 검증에 실패했습니다.");
        window.close();
        return;
      }

      try {
        // 서버에 네이버 로그인 요청
        const response = await fetch(
          "http://localhost:8080/api/auth/oauth/naver",
          {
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
          }
        );

        if (response.ok) {
          const data = await response.json();
          console.log("네이버 로그인 성공:", data);

          // 로컬 스토리지 정리
          localStorage.removeItem("naverState");

          // 부모 창에 로그인 성공 메시지 전송
          if (window.opener) {
            window.opener.postMessage(
              { type: "NAVER_LOGIN_SUCCESS", data: data },
              "http://localhost:3000"
            );
          }

          // 성공 메시지 표시 후 팝업 창 닫기
          setTimeout(() => {
            window.close();
          }, 1000);
        } else {
          const errorData = await response.json();
          console.error("서버 에러:", errorData);
          
          // 부모 창에 에러 메시지 전송
          if (window.opener) {
            window.opener.postMessage(
              { type: "NAVER_LOGIN_ERROR", error: errorData.error || "알 수 없는 오류" },
              "http://localhost:3000"
            );
          }
          
          alert(`네이버 로그인 실패: ${errorData.error || "알 수 없는 오류"}`);
          window.close();
        }
      } catch (error) {
        console.error("네이버 로그인 처리 중 오류:", error);
        
        // 부모 창에 에러 메시지 전송
        if (window.opener) {
          window.opener.postMessage(
            { type: "NAVER_LOGIN_ERROR", error: "로그인 처리 중 오류가 발생했습니다." },
            "http://localhost:3000"
          );
        }
        
        alert("로그인 처리 중 오류가 발생했습니다.");
        window.close();
      }
    };

    handleNaverCallback();
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">
          네이버 로그인 처리 중...
        </h2>
        <p className="text-gray-600">잠시만 기다려주세요.</p>
      </div>
    </div>
  );
}
