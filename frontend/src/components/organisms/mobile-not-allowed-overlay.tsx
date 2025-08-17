"use client";

import { ReactNode } from "react";

interface MobileNotAllowedOverlayProps {
  children?: ReactNode;
  title?: string;
  description?: string;
  subDescription?: string;
  additionalInfo?: string[];
}

export default function MobileNotAllowedOverlay({
  children,
  title = "PC 전용 서비스",
  description = "모바일 전용 화면에서는",
  subDescription = "티켓 꾸미기를 이용할 수 없어요",
  additionalInfo = [
    "* 이미 PC 환경인 경우에는, 브라우저 창을 늘려 PC 전용 화면으로 전환해주세요",
    "* 늘려도 화면이 보이지 않을 시 새로고침 해주세요"
  ]
}: MobileNotAllowedOverlayProps) {
  return (
    <div className="fixed inset-0 h-screen w-screen">
      {/* 블러 처리된 배경 */}
      <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-md z-10" />

      {/* 실제 컨텐츠 (블러 처리용) */}
      <div className="absolute inset-0 filter blur-sm">
        {children}
      </div>

      {/* 안내 메시지 오버레이 */}
      <div className="absolute inset-0 flex items-center justify-center z-20 p-6">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full text-center border border-gray-200">
          <div className="mb-6">
            <div className="w-16 h-16 mx-auto mb-4 bg-orange-100 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-orange-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.732 18.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>

            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {title}
            </h2>
          </div>

          <div className="space-y-3 text-sm text-gray-600 leading-relaxed">
            <p className="font-medium text-gray-800">
              {description}
              <br />
              {subDescription}
            </p>
            <p className="text-orange-600 font-medium">
              PC 환경으로 접속해주세요
            </p>
            <div className="pt-2 border-t border-gray-200 mt-4">
              {additionalInfo.map((info, index) => (
                <p key={index} className="text-xs text-gray-500 mt-1">
                  {info}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
