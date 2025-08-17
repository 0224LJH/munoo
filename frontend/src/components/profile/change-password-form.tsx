"use client";

import { useState } from "react";
import BoxedButton from "../atoms/boxed-button";
import Input from "../atoms/input";
import { apiClient } from "@/utils/api";
import { getUserId } from "@/stores/userStore";
import { useRouter } from "next/navigation";
import { devError, devLog  } from "@/utils/logger";
import { usePatchUserStore } from "@/stores/modalStore";
import { useToast } from "@/utils/toast";
export default function ChangePasswordForm() {
  const router = useRouter();
  const { close } = usePatchUserStore();
  const { success, error: toastError } = useToast();
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
  });

  const [errors, setErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    submit?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);

  // 폼 요소 변경 핸들링
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // 에러 초기화
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const userId = getUserId();

    if (!userId) {
      // 로그인 안되어있으면 로그인 페이지로 이동
      router.push("/login");
      return;
    }

    // 유효성 검사 (UI 전용)
    const newErrors: typeof errors = {};

    if (!formData.currentPassword?.trim()) {
      newErrors.currentPassword = "현재 비밀번호를 입력해주세요";
    }

    if (!formData.newPassword?.trim()) {
      newErrors.newPassword = "새 비밀번호를 입력해주세요";
    }

    // 에러가 있으면 제출 중단
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // 비밀번호 변경 요청
    try {
      const response = await apiClient.patch(`/api/user/${userId}/password`, {
        originPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });



      if (response.status === 401 || response.status === 403) {
        setErrors((prev) => ({
          ...prev,
          submit: "인증 실패 - 로그인이 필요합니다.",
        }));
        devError("인증 실패 - 로그인이 필요합니다.");
        return;
      }

      if (response.status && response.status >= 400) {
        setErrors((prev) => ({
          ...prev,
          submit: (response?.data as { message: string })?.message,
        }));
        return;
        // throw new Error(`HTTP error! status: ${response.status}`);
      }

      

      // 성공 시 토스트 + 모달 닫기
      success("비밀번호가 변경되었습니다.");
      close();
    } catch (err: any) {
      toastError("비밀번호 변경에 실패했습니다.");
      throw err;
    }

    setIsLoading(true);
    try {
      devLog("비밀번호 변경 요청:", formData);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        <div className="space-y-2 py-4">
          <Input
            label="현재 비밀번호"
            type="password"
            name="currentPassword"
            onChange={handleInputChange}
            value={formData.currentPassword}
            error={errors.currentPassword}
          />
          <Input
            label="새 비밀번호"
            type="password"
            name="newPassword"
            onChange={handleInputChange}
            value={formData.newPassword}
            error={errors.newPassword}
          />
          {errors.submit && (
            <div className="text-red-500 text-sm text-center">{errors.submit}</div>
          )}
          <div className="flex justify-center w-full">
            <BoxedButton className="w-full" color="orange" disabled={isLoading}>
              {isLoading ? "변경 중" : "비밀번호 변경"}
            </BoxedButton>
          </div>
        </div>
      </form>
    </>
  );
}
