'use client'

import React from "react";
import Overlay from "../atoms/overlay";
import IconButton from "../atoms/icon-button";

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
  if (!isOpen) return null;

  return (
    <>
      <Overlay isOpen={isOpen} onClick={onClose} />

      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        aria-modal="true"
        role="dialog"
      >
        <div
          className={`bg-white rounded-lg shadow-lg w-full max-w-lg ${className}`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-between items-center px-4 py-3 border-b">
            {/* ✅ title 영역: 문자열 vs JSX 대응 */}
            <div className="flex-1 overflow-hidden">
              {typeof title === 'string' ? (
                <h3 className="text-lg font-semibold truncate">{title}</h3>
              ) : (
                <div className="w-full overflow-hidden">{title}</div>
              )}
            </div>

            <IconButton
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              }
              size="sm"
              color="gray"
              className="hover:bg-gray-100"
              onClick={onClose}
            />
          </div>

          {/* Body */}
          <div className="px-4 py-4">{children}</div>

          {/* Footer (선택사항) */}
          {footer && <div className="px-4 py-3 border-t bg-gray-50">{footer}</div>}
        </div>
      </div>
    </>
  );
};

export default Modal;
