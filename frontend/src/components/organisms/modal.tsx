"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import IconButton from "../atoms/icon-button";
import { ModalCloseIcon } from "../icons/icons";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  className = "",
}) => {
  // 클라이언트 마운트 여부 확인 (SSR에서 document 사용 방지)
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 배경 스크롤 방지 및 복원
  useEffect(() => {
    if (!mounted) return; // 마운트가 되었을 때만 실행

    if (isOpen) {
      // 모달 열 때 스크롤 방지
      document.body.style.overflow = "hidden";
    } else {
      // 모달 닫을 때 스크롤 복원
      document.body.style.overflow = "unset";
    }

    return () => {
      // 컴포넌트 언마운트 시 스크롤 복원
      document.body.style.overflow = "unset";
    };
  }, [isOpen, mounted]);

  // ESC 키를 눌러 모달 닫기
  useEffect(() => {
    if (!mounted || !isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, mounted, onClose]);

  if (!mounted || !isOpen) return null;

  const modalUI = (
    <>
      {/* 백드롭: NavBar 포함 전체 덮기 + 클릭 차단 */}
      <div
        className="fixed inset-0 z-[9998] bg-black/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
        style={{ pointerEvents: "auto" }}
      />

      {/* 모달 컨테이너 */}
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        onMouseDown={onClose} // 컨테이너 영역 클릭 시 닫기
      >
        <div
          className={`bg-white rounded-lg shadow-lg w-full max-w-2xl ${className}`}
          onMouseDown={(e) => e.stopPropagation()} // 콘텐츠 클릭은 전파 차단
        >
          {/* Header */}
          <div className="flex justify-between items-center px-4 py-3 border-b">
            <div className="flex-1 overflow-hidden">
              {typeof title === "string" ? (
                <h3 className="text-lg font-semibold truncate">{title}</h3>
              ) : (
                <div className="w-full overflow-hidden">{title}</div>
              )}
            </div>
            <IconButton
              icon={<ModalCloseIcon />}
              size="sm"
              color="gray"
              className="hover:bg-gray-100"
              onClick={onClose}
            />
          </div>

          {/* Body */}
          <div className="px-4 py-4">{children}</div>

          {/* Footer */}
          {footer && <div className="px-4 py-3 border-t bg-gray-50">{footer}</div>}
        </div>
      </div>
    </>
  );

  // ✅ 포털로 body에 렌더 → NavBar 위에서 확실히 덮음
  return createPortal(modalUI, document.body);
};

export default Modal;
