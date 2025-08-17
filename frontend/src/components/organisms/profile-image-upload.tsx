"use client";

import { useState, useRef } from "react";
import Image from "../atoms/image";
import { DeleteIcon, PlusIcon } from "../icons/icons";

interface ProfileImageUploadProps {
  onImageChange?: (file: File | null) => void;
  initialImageUrl?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function ProfileImageUpload({
  onImageChange,
  initialImageUrl,
  size = "md",
  className = "",
}: ProfileImageUploadProps) {
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [fileUploadError, setFileUploadError] = useState<string>("");
  const [hasChangedImage, setHasChangedImage] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 크기별 스타일 설정
  const sizeClasses = {
    sm: "w-16 h-16",
    md: "w-20 h-20",
    lg: "w-24 h-24",
  };

  const buttonSizeClasses = {
    sm: "w-5 h-5",
    md: "w-6 h-6",
    lg: "w-7 h-7",
  };

  const handleProfileImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 파일 타입 체크
      if (!file.type.startsWith("image/")) {
        setFileUploadError("이미지 파일만 업로드 가능합니다.");
        setProfileImage(null);
        setHasChangedImage(false);
        onImageChange?.(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      // 파일 용량 체크 (최대 10MB, 10,000,000 bytes 기준)
      const MAX_FILE_SIZE_BYTES = 10_000_000;
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setFileUploadError( `이미지는 최대 10MB까지 업로드할 수 있습니다.\n기본 이미지로 저장됩니다.`);
        setProfileImage(null);
        setHasChangedImage(false);
        onImageChange?.(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      setProfileImage(file);
      setFileUploadError("");
      // 같은 파일을 다시 선택해도 onChange가 트리거되도록 value 초기화
      if (fileInputRef.current) fileInputRef.current.value = "";
      // 부모 컴포넌트에는 File 객체만 전달 (blob URL이 아닌)
      onImageChange?.(file);
    }
  };

  const handleRemoveImage = () => {
    setProfileImage(null);
    setHasChangedImage(false);
    setFileUploadError("");
    onImageChange?.(null);

    // input 요소의 value를 초기화하여 같은 파일을 다시 선택할 수 있도록 함
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center space-x-4 justify-center">
        <div className="relative">
          {/* 프로필 이미지 미리보기 */}
          <div
            className={`${sizeClasses[size]} rounded-full bg-gray-100 border-2 border-gray-200 flex items-center justify-center overflow-hidden`}
          >
            {profileImage && !fileUploadError ? (
              <Image
                key={`${profileImage.name}-${profileImage.size}-${profileImage.lastModified}`}
                variant="userProfile"
                src={URL.createObjectURL(profileImage)}
                alt="프로필 미리보기"
                width={size === "sm" ? 64 : size === "md" ? 80 : 96}
                height={size === "sm" ? 64 : size === "md" ? 80 : 96}
              />
            ) : initialImageUrl ? (
              <Image
                variant="userProfile"
                src={initialImageUrl}
                alt="프로필 이미지"
                width={size === "sm" ? 64 : size === "md" ? 80 : 96}
                height={size === "sm" ? 64 : size === "md" ? 80 : 96}
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-gray-400">
                <span className="text-xs">이미지</span>
              </div>
            )}
          </div>

          {/* 파일 업로드 버튼 (이미지를 변경하지 않았을 때만 표시) */}
          {!hasChangedImage && (
            <label
              className={`absolute bottom-0 right-0 ${buttonSizeClasses[size]} bg-orange-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-orange-600 transition-colors`}
            >
              <PlusIcon />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleProfileImageChange}
                className="hidden"
              />
            </label>
          )}

          {/* 이미지 제거 버튼 (이미지를 변경했을 때만 표시) */}
          {(hasChangedImage) && (
            <button
              type="button"
              onClick={handleRemoveImage}
              className={`absolute top-0 right-0 ${buttonSizeClasses[size]} bg-red-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-red-600 transition-colors`}
            >
              <DeleteIcon />
            </button>
          )}
        </div>
      </div>

      {/* 파일 업로드 에러 메시지 */}
      {fileUploadError && (
        <div className="p-2 text-sm text-red-500 text-center rounded">
          <p style={{ whiteSpace: "pre-line" }}>{fileUploadError}</p>
        </div>
      )}
    </div>
  );
}
