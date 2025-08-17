"use client";

import { ReactNode } from "react";

interface NotUpdateOverlayProps {
  children?: ReactNode;
  title?: string;
  description?: string;
  subDescription?: string;
  additionalInfo?: string[];
  onClose?: () => void;
}

export default function NotUpdateOverlay({
  children,
  title = "업데이트 준비 중입니다.",
  description = "Munoo에서 열심히 프로필 티켓 꾸미기를 준비하고 있어요.",
  subDescription = "조금만 기다려주세요!",
  onClose,
}: NotUpdateOverlayProps) {
  return (
    <div className="fixed inset-0 h-screen w-screen">
      {/* 블러 처리된 배경 */}
      <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-md z-10" />

      {/* 실제 컨텐츠 (블러 처리용) */}
      <div className="absolute inset-0 filter blur-sm">{children}</div>

      {/* 안내 메시지 오버레이 */}
      <div className="absolute inset-0 flex items-center justify-center z-20 p-6">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full text-center border border-gray-200 relative">
          {/* Close 버튼 */}
          {onClose && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors duration-200 group"
              aria-label="닫기"
            >
              <svg
                className="w-5 h-5 text-gray-600 group-hover:text-gray-800 transition-colors duration-200"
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
            </button>
          )}
          <div className="mb-6">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-orange-100 to-orange-200 rounded-full flex items-center justify-center shadow-lg">
              <svg
                className="w-10 h-10 text-orange-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                />
              </svg>
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mb-4 bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">
              {title}
            </h2>
          </div>

          <div className="space-y-4 text-sm text-gray-600 leading-relaxed">
            <p className="font-medium text-gray-800 text-lg">{description}</p>
            <p className="text-orange-600 font-semibold text-base">
              {subDescription}
            </p>

            {/* 로딩 애니메이션 */}
            <div className="flex justify-center mt-6">
              <div className="flex space-x-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full animate-bounce"></div>
                <div
                  className="w-3 h-3 bg-orange-500 rounded-full animate-bounce"
                  style={{ animationDelay: "0.1s" }}
                ></div>
                <div
                  className="w-3 h-3 bg-orange-500 rounded-full animate-bounce"
                  style={{ animationDelay: "0.2s" }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
