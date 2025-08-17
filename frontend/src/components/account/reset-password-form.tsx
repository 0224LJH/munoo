"use client";

import React, { useState, useEffect } from "react";
import Input from "@/components/atoms/input";
import SectionTitle from "@/components/atoms/section-title";
import BoxedButton from "@/components/atoms/boxed-button";
import Overlay from "@/components/atoms/overlay";
import { useRouter } from "next/navigation";
import {
  sendVerificationCode,
  verifyCodeForFindPassword,
} from "@/api/accounts";

interface FindPasswordFormData {
  email: string;
  verificationCode: string;
}

export default function ResetPasswordForm() {
  const router = useRouter();
  const [formData, setFormData] = useState<FindPasswordFormData>({
    email: "",
    verificationCode: "",
  });
  const [errors, setErrors] = useState<Partial<FindPasswordFormData>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // 인증코드 관련 상태
  const [timeLeft, setTimeLeft] = useState(0);
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isCodeExpired, setIsCodeExpired] = useState(false);
  const [isCodeVerified, setIsCodeVerified] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");

  // 타이머 효과
  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (timeLeft > 0) {
      timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && isCodeSent) {
      setIsCodeExpired(true);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [timeLeft, isCodeSent]);

  // 인증코드 타이머 포맷
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const handleInputChange =
    (field: keyof FindPasswordFormData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setFormData((prev) => ({ ...prev, [field]: value }));

      // 에러 초기화
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }

      // 성공 메시지 초기화
      setSuccessMessage("");
    };

  // 인증코드 입력 시 에러 초기화
  const handleVerificationCodeChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, verificationCode: value }));

    // 에러 초기화
    if (errors.verificationCode) {
      setErrors((prev) => ({ ...prev, verificationCode: undefined }));
    }
  };

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // 이메일 인증코드 발송
  const handleSendVerificationCode = async () => {
    if (!formData.email || !isValidEmail(formData.email)) {
      setErrors((prev) => ({ ...prev, email: "올바른 이메일을 입력해주세요" }));
      return;
    }

    // 재발송인 경우 인증코드 입력을 일시적으로 숨김
    if (isCodeSent) {
      setIsResending(true);
    }

    setIsLoading(true);

    try {
      const response = await sendVerificationCode(formData.email, false);
      if (response?.status === 200) {
        // 타이머 시작 (5분 = 300초)
        setSuccessMessage(
          isCodeSent
            ? "인증 코드가 재발송되었습니다."
            : "인증 코드가 발송되었습니다."
        );
        setTimeLeft(300);
        setIsCodeSent(true);
        setIsCodeExpired(false);
        setIsCodeVerified(false); // 인증코드 재발송 시 검증 상태 초기화
        setFormData((prev) => ({ ...prev, verificationCode: "" })); // 인증코드 입력 필드 초기화
        setErrors((prev) => ({ ...prev, verificationCode: undefined })); // 인증코드 에러 초기화
        setIsResending(false); // 재발송 완료 시 다시 표시
      } else if (response?.status === 400) {
        const data = response.data as {
          existUserInfo: { isExist: boolean; provider: string };
        };
        if (data.existUserInfo.isExist === false) {
          setErrors((prev) => ({
            ...prev,
            email: "존재하지 않는 이메일입니다.",
          }));
        } else if (data.existUserInfo.provider !== "local") {
          setErrors((prev) => ({
            ...prev,
            email: "소셜 로그인 유저는 불가능합니다.",
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            email: "이메일 전송에 실패했습니다.",
          }));
        }
        setIsResending(false); // 실패 시에도 다시 표시
      }
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        email: "이메일 전송에 실패했습니다.",
      }));
      setIsResending(false); // 에러 시에도 다시 표시
    } finally {
      setIsLoading(false);
    }
  };

  // 인증코드 확인
  const handleVerifyCode = async () => {
    if (!formData.verificationCode) {
      setErrors((prev) => ({
        ...prev,
        verificationCode: "인증코드를 입력해주세요",
      }));
      return;
    }

    if (isCodeExpired) {
      setErrors((prev) => ({
        ...prev,
        verificationCode: "인증코드가 만료되었습니다. 재발송해주세요.",
      }));
      return;
    }

    setIsLoading(true);
    try {
      const response = await verifyCodeForFindPassword(
        formData.verificationCode,
        formData.email
      );
      if (response?.status === 200) {
        setIsCodeVerified(true);
        // 성공 시 타이머 관련 상태 초기화
        setTimeLeft(0);
        setIsCodeExpired(false);
        setSuccessMessage("인증이 완료되었습니다.");
        setCurrentStep(2);
        setIsSubmitted(true); // 인증 완료 시 submitted 상태로 변경
      } else if (response?.status === 400) {
        setErrors((prev) => ({
          ...prev,
          verificationCode: "인증코드가 올바르지 않습니다.",
        }));
      }
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        verificationCode: "인증코드가 올바르지 않습니다.",
      }));
    } finally {
      setIsLoading(false);
    }
  };

  // 이메일 인증코드 발송 버튼 클릭 시 인증코드 입력
  const handleEmailKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSendVerificationCode();
    }
  };

  // 인증코드 입력 시 엔터키 누르면 인증코드 확인
  const handleVerificationCodeKeyPress = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleVerifyCode();
    }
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
              {/* 이메일 입력 및 인증코드 입력 - 인증이 완료되지 않았을 때만 표시 */}
              {!isCodeVerified && (
                <>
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
                            onKeyDown={handleEmailKeyPress}
                          />
                        </div>
                        <div className="flex">
                          <BoxedButton
                            onClick={handleSendVerificationCode}
                            className="h-[42px] px-4 text-sm w-20"
                            color="orange"
                            disabled={isLoading}
                          >
                            {isLoading
                              ? "발송중"
                              : isCodeSent
                              ? "재발송"
                              : "인증"}
                          </BoxedButton>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 인증코드 입력 - 이메일 인증 후에만 표시 */}
                  {(isCodeSent || isCodeExpired) && !isResending && (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <Input
                            type="text"
                            label="인증코드"
                            labelPosition="left"
                            placeholder="인증코드를 입력해주세요"
                            value={formData.verificationCode}
                            onChange={handleVerificationCodeChange}
                            error={errors.verificationCode}
                            onKeyDown={handleVerificationCodeKeyPress}
                          />
                        </div>
                        <div className="flex">
                          <BoxedButton
                            onClick={handleVerifyCode}
                            className="h-[42px] px-4 text-sm w-20 border-none"
                            color="orange"
                            disabled={isCodeExpired || isLoading}
                          >
                            {isLoading ? "진행중" : "완료"}
                          </BoxedButton>
                        </div>
                      </div>

                      {/* 인증코드 타이머 표시 */}
                      <div className="text-sm flex items-center gap-2 justify-end p-2">
                        {!isCodeVerified && (
                          <>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                              className="size-4"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                              />
                            </svg>

                            {isCodeExpired ? (
                              <span className="text-red-500 font-medium">
                                인증코드가 만료되었습니다. 재발송해주세요.
                              </span>
                            ) : (
                              <span
                                className={`font-medium ${
                                  timeLeft <= 60
                                    ? "text-red-500"
                                    : "text-gray-600"
                                }`}
                              >
                                남은 시간: {formatTime(timeLeft)}
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </>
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
