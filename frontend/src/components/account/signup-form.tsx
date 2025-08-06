"use client";

import React, { useState, useEffect } from "react";
import { SignupData } from "@/types/user";
import Input from "../atoms/input";
import SectionTitle from "../atoms/section-title";
import BoxedButton from "../atoms/boxed-button";
import {
  signup,
  checkDuplicate,
  sendVerificationCode,
  verifyCode,
} from "@/api/users";
import ImageComponent from "../atoms/image";
import { useRouter } from "next/navigation";

export default function SignupForm() {
  const router = useRouter();

  const [formData, setFormData] = useState<SignupData>({
    email: "",
    password: "",
    username: "",
    handle: "",
  });

  const [verificationCode, setVerificationCode] = useState("");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [errors, setErrors] = useState<
    Partial<SignupData & { verificationCode: string; submit?: string }>
  >({});
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [handleVerified, setHandleVerified] = useState(false);
  const [isCodeVerified, setIsCodeVerified] = useState(false);

  // 인증코드 타이머 관련 상태
  const [timeLeft, setTimeLeft] = useState(0);
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isCodeExpired, setIsCodeExpired] = useState(false);

  // 메시지 상태 추가
  const [successMessage, setSuccessMessage] = useState("");
  const [duplicateCheckMessage, setDuplicateCheckMessage] = useState("");
  const [fileUploadError, setFileUploadError] = useState("");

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

  // 인풋 변경 시 에러 초기화
  const handleInputChange =
    (field: keyof SignupData) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setFormData((prev) => ({ ...prev, [field]: value }));

      // 에러 초기화
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }

      // 닉네임이 변경되면 중복확인 상태 초기화
      if (field === "handle") {
        setHandleVerified(false);
        setDuplicateCheckMessage(""); // 중복확인 메시지 초기화
      }

      // 성공 메시지 초기화
      setSuccessMessage("");
    };

  // 인증코드 입력 시 에러 초기화
  const handleVerificationCodeChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setVerificationCode(value);

    // 에러 초기화
    if (errors.verificationCode) {
      setErrors((prev) => ({ ...prev, verificationCode: undefined }));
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
      handleVerifyCodeOnly();
    }
  };

  // 프로필 이미지 변경 시 파일 타입 검증
  const handleProfileImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 파일 타입 검증 (이미지 파일만)
      if (!file.type.startsWith("image/")) {
        setFileUploadError("이미지 파일만 업로드 가능합니다.");
        return;
      }

      setProfileImage(file);
      setFileUploadError(""); // 파일 업로드 성공 시 에러 메시지 초기화
    }
  };

  // 이메일 형식 검증
  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // 이메일 인증코드 발송
  const handleSendVerificationCode = async () => {
    if (!formData.email || !isValidEmail(formData.email)) {
      setErrors((prev) => ({ ...prev, email: "올바른 이메일을 입력해주세요" }));
      return;
    }

    setIsLoading(true);

    try {
      const response = await sendVerificationCode(formData.email, true);
      const responseData = response?.data as {
        existUserInfo?: {
          isExist: boolean;
        };
      };
      if (response?.status === 200) {
        // 타이머 시작 (5분 = 300초)
        setSuccessMessage(" 인증 코드가 발송되었습니다.");
        setTimeLeft(300);
        setIsCodeSent(true);
        setIsCodeExpired(false);
        setIsCodeVerified(false); // 인증코드 재발송 시 검증 상태 초기화
        setVerificationCode(""); // 인증코드 입력 필드 초기화
      } else if (response?.status === 400) {
        if (responseData?.existUserInfo?.isExist) {
          setErrors((prev) => ({
            ...prev,
            email: "이미 사용 중인 이메일입니다.",
          }));
          return;
        }
        setErrors((prev) => ({
          ...prev,
          email: "인증 코드 발송에 실패했습니다.",
        }));
      }
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        email: "이메일 전송에 실패했습니다.",
      }));
    } finally {
      setIsLoading(false);
    }
  };

  // 인증코드 입력 시 인증코드 확인
  const handleVerifyCodeOnly = async () => {
    if (!verificationCode) {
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
      const response = await verifyCode(verificationCode, formData.email);
      if (response?.status === 200) {
        setIsCodeVerified(true);
        // 성공 시 타이머 관련 상태 초기화
        setTimeLeft(0);
        setIsCodeExpired(false);
        setSuccessMessage("");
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

  // 다음 버튼 클릭 시 다음 단계로 이동
  const handleNextStep = () => {
    if (currentStep === 1) {
      // 이메일 검증만 수행
      if (!formData.email) {
        setErrors((prev) => ({ ...prev, email: "이메일을 입력해주세요" }));
        return;
      }
      if (!isValidEmail(formData.email)) {
        setErrors((prev) => ({
          ...prev,
          email: "올바른 이메일 형식이 아닙니다",
        }));
        return;
      }

      // 인증코드 검증 상태 확인
      if (!isCodeVerified) {
        setErrors((prev) => ({
          ...prev,
          verificationCode: "인증코드를 확인해주세요",
        }));
        return;
      }

      setCurrentStep(2);
      setSuccessMessage(""); // 성공 메시지 초기화
    } else if (currentStep === 2) {
      if (!validateStep2()) return;
      setCurrentStep(3);
      setSuccessMessage(""); // 성공 메시지 초기화
    }
  };

  // 닉네임 중복 확인
  const handleCheckDuplicate = async () => {
    if (!formData.handle) {
      setDuplicateCheckMessage("닉네임을 먼저 입력해주세요");
      return;
    }

    setIsLoading(true);

    try {
      const response = await checkDuplicate(formData.handle);
      console.log(response);
      if (response?.status === 200) {
        setDuplicateCheckMessage("사용 가능한 닉네임입니다.");
        setHandleVerified(true);
      } else if (response?.status === 400) {
        setDuplicateCheckMessage("중복된 닉네임입니다.");
        setHandleVerified(false);
      }
    } catch (error) {
      setDuplicateCheckMessage("닉네임 중복 확인에 실패했습니다.");
      setHandleVerified(false);
    } finally {
      setIsLoading(false);
    }
  };

  const validateStep2 = () => {
    const newErrors: Partial<SignupData & { verificationCode: string }> = {};

    if (!formData.password) newErrors.password = "비밀번호를 입력해주세요";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = () => {
    const newErrors: Partial<SignupData & { verificationCode: string }> = {};

    if (!formData.username) newErrors.username = "이름을 입력해주세요";
    if (!formData.handle) newErrors.handle = "닉네임을 입력해주세요";
    if (!handleVerified) newErrors.handle = "닉네임 중복 확인을 완료해주세요";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateStep3()) {
      return;
    }

    setIsLoading(true);

    try {
      await signup(formData, profileImage || undefined);
      router.push("/login");
    } catch (error) {
      console.error("회원가입 에러:", error);
      setErrors((prev) => ({
        ...prev,
        submit: "회원가입 중 오류가 발생했습니다.",
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const getProgressPercentage = () => {
    if (currentStep === 1) return 33;
    if (currentStep === 2) return 66;
    if (currentStep === 3) return 100;
    return 0;
  };

  return (
    <div className="w-[500px] mx-auto p-10 bg-white rounded-2xl shadow-lg">
      <SectionTitle className="text-center">회원가입</SectionTitle>

      {/* Progress Bar */}
      <div className="mt-8 mb-8">
        <div className="flex justify-between items-center mb-2">
          <span
            className={`text-sm font-medium ${
              currentStep >= 1 ? "text-orange-600" : "text-gray-400"
            }`}
          >
            Step 1
          </span>
          <span
            className={`text-sm font-medium ${
              currentStep >= 2 ? "text-orange-600" : "text-gray-400"
            }`}
          >
            Step 2
          </span>
          <span
            className={`text-sm font-medium ${
              currentStep >= 3 ? "text-orange-600" : "text-gray-400"
            }`}
          >
            Step 3
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-orange-500 h-2 rounded-full transition-all duration-500 ease-in-out"
            style={{ width: `${getProgressPercentage()}%` }}
          ></div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 h-[400px]" noValidate>
        {/* Step 1: 이메일 및 인증코드 */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex gap-2">
                <div className="flex-1">
                  <Input
                    type="email"
                    label="이메일"
                    labelPosition="left"
                    placeholder="이메일"
                    value={formData.email}
                    onChange={handleInputChange("email")}
                    error={errors.email}
                    onKeyDown={handleEmailKeyPress}
                  />

                  {successMessage && successMessage.includes("인증 코드") && (
                    <p className="text-xs text-orange-500 mt-1 text-right">
                      {successMessage}
                    </p>
                  )}
                </div>
                <div className="flex">
                  <BoxedButton
                    onClick={handleSendVerificationCode}
                    className="h-[42px] px-4 text-sm w-20"
                    color="orange"
                    disabled={isLoading}
                  >
                    {isLoading ? "발송중..." : isCodeSent ? "재발송" : "인증"}
                  </BoxedButton>
                </div>
              </div>
            </div>

            {/* 인증코드 입력 - 이메일 인증 후에만 표시 */}
            {isCodeSent && (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Input
                      type="text"
                      label="인증코드"
                      labelPosition="left"
                      placeholder="인증코드"
                      value={verificationCode}
                      onChange={handleVerificationCodeChange}
                      error={errors.verificationCode}
                      onKeyDown={handleVerificationCodeKeyPress}
                    />
                    {errors.verificationCode && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.verificationCode}
                      </p>
                    )}
                    {successMessage &&
                      successMessage.includes("인증이 완료") && (
                        <p className="text-xs text-green-500 mt-1">
                          {successMessage}
                        </p>
                      )}
                  </div>
                  <div className="flex">
                    <BoxedButton
                      onClick={handleVerifyCodeOnly}
                      className="h-[42px] px-4 text-sm w-20 border-none"
                      color="orange"
                      disabled={isCodeExpired || isLoading}
                    >
                      {isLoading ? "확인중..." : "확인"}
                    </BoxedButton>
                  </div>
                </div>

                {/* 인증코드 타이머 표시 */}
                <div className="text-sm flex items-center gap-2 justify-end p-2">
                  {isCodeVerified ? (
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
                        인증이 완료되었습니다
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
                            timeLeft <= 60 ? "text-red-500" : "text-gray-600"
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

            {/* 다음 버튼 - 인증코드 확인 후에만 표시 */}
            {isCodeVerified && (
              <div className="pt-4">
                <BoxedButton
                  onClick={handleNextStep}
                  className="w-full text-lg font-semibold"
                  color="orange"
                >
                  다음
                </BoxedButton>
              </div>
            )}
          </div>
        )}

        {/* Step 2: 비밀번호 */}
        {currentStep === 2 && (
          <div className="space-y-4">
            {/* 비밀번호 입력 */}
            <Input
              type="password"
              label="비밀번호"
              labelPosition="left"
              placeholder="비밀번호"
              value={formData.password}
              onChange={handleInputChange("password")}
              error={errors.password}
            />
            {errors.password && (
              <p className="text-xs text-red-500 mt-1">{errors.password}</p>
            )}

            <div className="pt-4">
              <BoxedButton
                onClick={handleNextStep}
                className="w-full text-lg font-semibold"
                color="orange"
              >
                다음
              </BoxedButton>
            </div>
          </div>
        )}

        {/* Step 3: 프로필 이미지, 이름, 닉네임 */}
        {currentStep === 3 && (
          <div className="space-y-4">
            {/* 프로필 이미지 업로드 */}
            <div className="space-y-2 py-4">
              <label className="block text-sm font-medium text-gray-700">
                프로필 이미지
              </label>
              <div className="flex items-center space-x-4 justify-center">
                <div className="relative">
                  {/* 프로필 이미지 미리보기 */}
                  <div className="w-20 h-20 rounded-full bg-gray-100 border-2 border-gray-200 flex items-center justify-center overflow-hidden">
                    {profileImage ? (
                      <ImageComponent
                        variant="userProfile"
                        src={URL.createObjectURL(profileImage)}
                        alt="프로필 미리보기"
                        width={80}
                        height={80}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-gray-400">
                        <span className="text-xs">이미지</span>
                      </div>
                    )}
                  </div>

                  {/* 파일 업로드 버튼 */}
                  <label className="absolute bottom-0 right-0 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-orange-600 transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="white"
                      className="w-3 h-3"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 4.5v15m7.5-7.5h-15"
                      />
                    </svg>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfileImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* 파일 업로드 에러 메시지 */}
              {fileUploadError && (
                <div className="p-2 text-sm bg-red-100 text-red-700 rounded">
                  {fileUploadError}
                </div>
              )}
            </div>

            {/* 이름 입력 */}
            <Input
              type="text"
              label="이름"
              labelPosition="left"
              placeholder="이름"
              value={formData.username}
              onChange={handleInputChange("username")}
              error={errors.username}
            />
            {errors.username && (
              <p className="text-xs text-red-500 mt-1">{errors.username}</p>
            )}

            {/* 닉네임 입력 */}
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  type="text"
                  label="닉네임"
                  placeholder="닉네임"
                  labelPosition="left"
                  value={formData.handle}
                  onChange={handleInputChange("handle")}
                  error={errors.handle}
                />
                {errors.handle && (
                  <p className="text-xs text-red-500 mt-1">{errors.handle}</p>
                )}
              </div>
              <div className="flex">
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

            {/* 회원가입 버튼 */}
            {handleVerified && (
              <div className="pt-4">
                <BoxedButton
                  onClick={() => {
                    if (validateStep3()) {
                      handleSubmit({
                        preventDefault: () => {},
                      } as React.FormEvent<HTMLFormElement>);
                    }
                  }}
                  className="w-full text-lg font-semibold"
                  color="orange"
                  disabled={isLoading}
                >
                  {isLoading ? "진행중" : "완료"}
                </BoxedButton>
                {errors.submit && (
                  <p className="text-xs text-red-500 mt-2 text-center">
                    {errors.submit}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
