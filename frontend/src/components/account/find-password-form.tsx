"use client";

import React, { useState } from "react";
import Input from "@/components/atoms/input";
import SectionTitle from "@/components/atoms/section-title";
import BoxedButton from "@/components/atoms/boxed-button";
import Overlay from "@/components/atoms/overlay";
import { useRouter } from "next/navigation";

interface FindPasswordFormData {
  email: string;
  verificationCode: string;
}

export default function FindPasswordForm() {
  const router = useRouter();
  const [formData, setFormData] = useState<FindPasswordFormData>({
    email: "",
    verificationCode: "",
  });
  const [errors, setErrors] = useState<Partial<FindPasswordFormData>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleInputChange =
    (field: keyof FindPasswordFormData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setFormData((prev) => ({ ...prev, [field]: value }));

      // 에러 초기화
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSendVerificationCode = () => {
    if (!formData.email || !isValidEmail(formData.email)) {
      setErrors((prev) => ({ ...prev, email: "올바른 이메일을 입력해주세요" }));
      return;
    }

    setIsLoading(true);
    // TODO: 실제 이메일 인증 API 호출
    setTimeout(() => {
      setIsLoading(false);
      setCurrentStep(2);
    }, 1000);
  };

  const handleVerifyCode = () => {
    if (!formData.verificationCode) {
      setErrors((prev) => ({
        ...prev,
        verificationCode: "인증코드를 입력해주세요",
      }));
      return;
    }

    setIsLoading(true);
    // TODO: 실제 인증코드 확인 API 호출
    setTimeout(() => {
      setIsLoading(false);
      setIsSubmitted(true);
    }, 1000);
  };

  const validateForm = () => {
    const newErrors: Partial<FindPasswordFormData> = {};

    if (!formData.email) newErrors.email = "이메일을 입력해주세요";
    else if (!isValidEmail(formData.email))
      newErrors.email = "올바른 이메일 형식이 아닙니다";

    if (!formData.verificationCode)
      newErrors.verificationCode = "인증코드를 입력해주세요";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleClose = () => {
    router.back();
  };

  return (
    <>
      <Overlay isOpen={true} onClick={handleClose} />
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <div className="w-[500px] mx-auto p-10 bg-white rounded-2xl shadow-lg relative">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl font-bold hover:cursor-pointer "
          >
            ×
          </button>
          <div className="relative mb-6">
            <SectionTitle className="text-center">비밀번호 찾기</SectionTitle>
          </div>

          {!isSubmitted ? (
            <div className="space-y-6">
              <div className="text-sm text-gray-600 mb-6">
                가입한 이메일로 비밀번호 재설정 링크를 보내드립니다.
              </div>
              {/* Step 1: 이메일 입력 */}
              <div
                className={`transition-all duration-500 ${
                  currentStep >= 1
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-4"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <Input
                        type="email"
                        label="이메일"
                        labelPosition="left"
                        placeholder="가입한 이메일을 입력해주세요"
                        value={formData.email}
                        onChange={handleInputChange("email")}
                        error={errors.email}
                      />
                    </div>
                    <div className="flex">
                      <BoxedButton
                        onClick={handleSendVerificationCode}
                        className={`h-[42px] px-4 text-sm ${
                          isLoading || !formData.email
                            ? "cursor-not-allowed"
                            : ""
                        }`}
                        color="orange"
                      >
                        {isLoading ? "재발송" : "인증"}
                      </BoxedButton>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 2: 인증코드 입력 */}
              {currentStep >= 2 && (
                <div
                  className={`transition-all duration-500 ${
                    currentStep >= 2
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-4"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <Input
                          type="text"
                          label="인증코드"
                          labelPosition="left"
                          placeholder="인증코드를 입력해주세요"
                          value={formData.verificationCode}
                          onChange={handleInputChange("verificationCode")}
                          error={errors.verificationCode}
                        />
                      </div>
                      <div className="flex">
                        <BoxedButton
                          onClick={handleVerifyCode}
                          className={`h-[42px] px-4 text-sm ${
                            isLoading || !formData.verificationCode
                              ? "cursor-not-allowed"
                              : ""
                          }`}
                          color="orange"
                        >
                          {isLoading ? "재발송" : "확인"}
                        </BoxedButton>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-gray-600">
                임시 비밀번호가 발급되었습니다.
                <br />
                이메일을 확인해주세요.
              </div>
              <BoxedButton
                onClick={handleClose}
                className="w-full h-12 text-lg font-semibold"
                color="orange"
              >
                확인
              </BoxedButton>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
