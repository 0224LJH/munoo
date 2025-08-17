"use client";

import { useRef, useState, useEffect } from "react";
import BoxedButton from "../atoms/boxed-button";
import Input from "../atoms/input";
import ProfileImageUpload from "../organisms/profile-image-upload";
import { PatchUser } from "@/types";
import { patchUser } from "@/api/users";
import { checkDuplicate } from "@/api/accounts";
import { usePatchUserStore } from "@/stores/modalStore";
import { devError, devLog } from "@/utils/logger";

export default function PatchUserForm({
  user,
  onProfileUpdate,
}: {
  user: PatchUser;
  onProfileUpdate?: () => void;
}) {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    username: user.username || "",
    handle: user.handle || "",
    introduction: user.introduction || "",
    profileImageUrl: user.profileImageUrl || "",
  });

  const [errors, setErrors] = useState<{
    username?: string;
    handle?: string;
    introduction?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [handleVerified, setHandleVerified] = useState(true); // 초기값을 true로 변경
  const [duplicateCheckMessage, setDuplicateCheckMessage] = useState("");
  const originalHandleRef = useRef(user.handle || "");
  const { close: closePatchUser } = usePatchUserStore();
  const [submitError, setSubmitError] = useState(false);

  // user prop이 변경될 때마다 formData 업데이트
  useEffect(() => {
    devLog("user", user);
    setFormData({
      username: user.username || "",
      handle: user.handle || "",
      introduction: user.introduction || "",
      profileImageUrl: user.profileImageUrl as string,
    });
    originalHandleRef.current = user.handle || "";
  }, [user]);

  // 프로필 이미지 변경
  const handleImageChange = (file: File | null) => {
    setSelectedImage(file);

    // formData의 profileImageUrl 업데이트
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setFormData((prev) => ({
        ...prev,
        profileImageUrl: imageUrl,
      }));
    } else {
      // 이미지가 제거된 경우 원래 이미지 URL로 복원
      setFormData((prev) => ({
        ...prev,
        profileImageUrl: user.profileImageUrl || "",
      }));
    }
  };

  // 폼 요소 변경 핸들링
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // 에러 초기화
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
      setSubmitError(false);
    }

    if (name === "username" && value.length > 10) {
      setErrors((prev) => ({
        ...prev,
        username: "이름은 10자 이내로 입력해주세요",
      }));
    }

    if (name === "handle" && value.length > 10) {
      setErrors((prev) => ({
        ...prev,
        handle: "닉네임은 10자 이내로 입력해주세요",
      }));
    }

    if (name === "introduction" && value.length > 25) {
      setErrors((prev) => ({
        ...prev,
        introduction: "소개는 25자 이내로 입력해주세요",
      }));
    }

    // 닉네임이 변경되면 중복확인 상태 초기화 (원래 닉네임과 다를 때만)
    if (name === "handle") {
      if (value !== originalHandleRef.current) {
        setHandleVerified(false);
        setDuplicateCheckMessage("");
      } else {
        setHandleVerified(true);
        setDuplicateCheckMessage("");
      }
    }
  };

  // 닉네임 중복확인
  const handleCheckDuplicate = async (
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();

    setErrors((prev) => ({ ...prev, handle: undefined }));

    if (!formData.handle.trim()) {
      setDuplicateCheckMessage("닉네임을 입력해주세요");
      return;
    }

    setIsLoading(true);

    try {
      const response = await checkDuplicate(formData.handle);
      if (response?.status === 200) {
        setDuplicateCheckMessage("사용 가능한 닉네임입니다.");
        setHandleVerified(true);
        if ((response?.data as { isExist: boolean })?.isExist) {
          setDuplicateCheckMessage("중복된 닉네임입니다.");
          setHandleVerified(false);
        }
      }
    } catch (error) {
      setDuplicateCheckMessage("닉네임 중복 확인에 실패했습니다.");
      setHandleVerified(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    setDuplicateCheckMessage("");

    e.preventDefault();

    // 유효성 검사
    const newErrors: typeof errors = {};

    if (!formData.username?.trim()) {
      newErrors.username = "이름을 입력해주세요";
    }

    if (!formData.handle?.trim()) {
      newErrors.handle = "닉네임을 입력해주세요";
    }

    // 닉네임이 변경되었고 아직 중복확인이 완료되지 않은 경우에만 에러
    if (formData.handle !== originalHandleRef.current && !handleVerified) {
      newErrors.handle = "닉네임 중복 확인을 완료해주세요";
    }

    // 에러가 있으면 제출 중단
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      // 변경된 값들만 전송
      const patchData: PatchUser = {};

      // 이름이 변경된 경우에만 포함
      if (formData.username?.trim() !== user.username?.trim()) {
        patchData.username = formData.username.trim();
      }

      // 닉네임이 변경된 경우에만 포함
      if (formData.handle?.trim() !== user.handle?.trim()) {
        patchData.handle = formData.handle.trim();
      }

      // 소개가 변경된 경우에만 포함
      if (formData.introduction?.trim() !== user.introduction?.trim()) {
        patchData.introduction = formData.introduction.trim();
      }

      // 변경된 데이터가 없고 이미지도 변경되지 않았으면 모달만 닫기
      if (Object.keys(patchData).length === 0 && !selectedImage) {
        closePatchUser();
        return;
      }

      setIsLoading(true);
      const res = await patchUser(patchData, selectedImage || undefined);

      if (res?.status === 200) {
        closePatchUser();
        onProfileUpdate?.(); // 프로필 업데이트 성공 시 콜백 호출
      } else {
        setSubmitError(true);
        devError("프로필 수정 실패");
      }
    } catch (error) {
      devError("프로필 수정 실패");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        {/* 프로필 이미지 업로드 */}
        <div className="space-y-2 py-4">
          <ProfileImageUpload
            onImageChange={handleImageChange}
            initialImageUrl={user.profileImageUrl}
            size="md"
          />
          <Input
            label="이름"
            type="text"
            name="username"
            onChange={handleInputChange}
            value={formData.username}
            error={errors.username}
            maxLength={10}
          />
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                label="닉네임"
                type="text"
                name="handle"
                onChange={handleInputChange}
                value={formData.handle}
                error={errors.handle}
                maxLength={10}
              />
            </div>
            {/* 닉네임이 변경되었을 때만 중복확인 버튼 표시 */}
            {formData.handle !== originalHandleRef.current && (
              <div
                className={`${errors.handle ? "h-[70px]" : ""} flex items-end`}
              >
                <BoxedButton
                  onClick={handleCheckDuplicate}
                  className={`h-[42px] px-4 text-sm ${
                    !formData.handle || isLoading ? "cursor-not-allowed" : ""
                  }`}
                  color="orange"
                  disabled={isLoading}
                >
                  중복확인
                </BoxedButton>
              </div>
            )}
          </div>

          {/* 중복확인 메시지 표시 */}
          {duplicateCheckMessage && (
            <div className="text-sm flex items-center gap-2 justify-end">
              {duplicateCheckMessage.includes("사용 가능") ? (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="size-4 text-orange-500"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                    />
                  </svg>
                  <span className="text-orange-500 font-medium">
                    {duplicateCheckMessage}
                  </span>
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="size-4 text-red-500"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                    />
                  </svg>
                  <span className="text-red-500 font-medium">
                    {duplicateCheckMessage}
                  </span>
                </>
              )}
            </div>
          )}
          <div className="space-y-1">
            <Input
              label="소개"
              type="text"
              name="introduction"
              onChange={handleInputChange}
              value={formData.introduction}
              error={errors.introduction}
              maxLength={25}
            />
            <div className="text-right text-xs text-gray-500">
              {formData.introduction.length}/25
            </div>
          </div>
          {submitError && (
            <div className="text-red-500 text-sm text-center">
              프로필 수정에 실패했습니다. 다시 시도해주세요.
            </div>
          )}
          <div className="flex justify-center w-full p-2 mr-3">
            <BoxedButton className="w-full" color="orange" disabled={isLoading}>
              {isLoading ? "수정 중" : "수정"}
            </BoxedButton>
          </div>
        </div>
      </form>
    </>
  );
}
