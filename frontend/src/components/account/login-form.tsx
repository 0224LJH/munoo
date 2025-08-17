"use client";

import React, { useState } from "react";
import Input from "../atoms/input";
import SectionTitle from "../atoms/section-title";
import BoxedButton from "../atoms/boxed-button";
import IconButton from "../atoms/icon-button";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { googleLogin, login as loginApi } from "@/api/accounts";
import { useUserStore } from "@/stores/userStore";
import { GoogleLogin, CredentialResponse } from "@react-oauth/google";
import { useOAuthLogin } from "@/hooks/useOAuthLogin";
import { devLog, devError } from "@/utils/logger";

interface LoginFormData {
  email: string;
  password: string;
}

export default function LoginForm() {
  const router = useRouter();
  const { login } = useUserStore();
  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState<Partial<LoginFormData>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const handleInputChange =
    (field: keyof LoginFormData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setFormData((prev) => ({ ...prev, [field]: value }));

      // 에러 초기화

      setLoginError("");

      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validateForm = () => {
    const newErrors: Partial<LoginFormData> = {};

    if (!formData.email) newErrors.email = "이메일을 입력해주세요";
    else if (!isValidEmail(formData.email))
      newErrors.email = "올바른 이메일 형식이 아닙니다";

    if (!formData.password) newErrors.password = "비밀번호를 입력해주세요";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const response = await loginApi(formData);

      if (response?.status === 200) {
        // 로그인 성공 시 홈페이지로 이동
        router.push("/home");
      } else if (response?.status === 401) {
        setLoginError("이메일과 비밀번호를 확인해주세요.");
      }
    } catch (error) {
      setLoginError("이메일과 비밀번호를 확인해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  const goSignup = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    router.push("/signup");
  };

  // GoogleLogin 컴포넌트용 핸들러
  const handleGoogleLoginSuccess = async (
    credentialResponse: CredentialResponse
  ) => {
    devLog("GoogleLogin 응답:", credentialResponse);

    if (!credentialResponse.credential) {
      devError("GoogleLogin: credential이 없습니다.");
      return;
    }

    try {
      const response = await googleLogin(credentialResponse.credential);
      devLog("GoogleLogin Response:", response);

      if (response) {
        // UserStore에 로그인 정보 저장 (googleLogin API에서 처리하도록 수정 필요)
        await login({
          userId: response.userId?.toString() || "",
        });

        // 로그인 성공 시 홈페이지로 이동
        router.push("/home");
      }
    } catch (error) {
      devError("Google 로그인 에러:", error);
      alert("Google 로그인에 실패했습니다.");
    }
  };

  const handleGoogleLoginError = () => {
    devLog("GoogleLogin Failed");
    alert("Google 로그인에 실패했습니다.");
  };

  // OAuth 로그인 훅 사용
  const handleNaverLogin = useOAuthLogin("naver", {
    onSuccess: async (userData) => {
      devLog("네이버 로그인 성공:", userData);

      // UserStore에 로그인 정보 저장
      await login({
        userId: userData.userId?.toString() || "",
      });

      // 로그인 성공 시 홈페이지로 이동
      router.push("/home");
    },
    onError: (error: string) => {
      devError("네이버 로그인 에러:", error);
      alert(`네이버 로그인에 실패했습니다: ${error}`);
    },
  });

  const handleKakaoLogin = useOAuthLogin("kakao", {
    onSuccess: async (userData) => {
      devLog("카카오 로그인 성공:", userData);

      // UserStore에 로그인 정보 저장
      await login({
        userId: userData.userId?.toString() || "",
      });

      // 로그인 성공 시 홈페이지로 이동
      router.push("/home");
    },
    onError: (error: string) => {
      devError("카카오 로그인 에러:", error);
      alert(`카카오 로그인에 실패했습니다: ${error}`);
    },
  });

  return (
    <div className="w-full max-w-[500px] mx-auto p-4 sm:p-6 md:p-10 bg-white rounded-2xl shadow-lg">
      <div>
        <SectionTitle className="text-center">로그인</SectionTitle>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 mt-8 h-full"
          noValidate
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (validateForm()) {
                handleSubmit({
                  preventDefault: () => {},
                } as React.FormEvent<HTMLFormElement>);
              }
            }
          }}
        >
          {/* 이메일 입력 */}
          <div className="space-y-2">
            <Input
              type="email"
              label="이메일"
              labelPosition="left"
              placeholder="이메일"
              value={formData.email}
              onChange={handleInputChange("email")}
              error={errors.email || loginError}
              showErrorMessage={Boolean(errors.email)}
            />
          </div>

          {/* 비밀번호 입력 */}
          <div className="space-y-2 mb-2">
            <Input
              type="password"
              label="비밀번호"
              labelPosition="left"
              placeholder="비밀번호"
              value={formData.password}
              onChange={handleInputChange("password")}
              error={errors.password || loginError}
              showErrorMessage={Boolean(errors.password || loginError)}
            />
          </div>

          {/* 비밀번호 링크 */}
          <div className="text-right">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                router.push("/reset-password");
              }}
              className="text-gray-500 hover:text-gray-700 text-sm underline"
            >
              비밀번호를 잊어버렸어요
            </button>
          </div>

          {/* 로그인 버튼 */}
          <div className="pt-4">
            <BoxedButton
              onClick={() => {
                if (validateForm()) {
                  handleSubmit({
                    preventDefault: () => {},
                  } as React.FormEvent<HTMLFormElement>);
                }
              }}
              className="w-full h-12 text-lg font-semibold"
              color="orange"
            >
              로그인
            </BoxedButton>
          </div>
        </form>

        {/* 회원가입 버튼 */}
        <div>
          <BoxedButton
            onClick={goSignup}
            className="w-full h-12 text-md font-semibold my-3"
            color="orange"
            variant="outline"
          >
            회원가입
          </BoxedButton>
        </div>

        {/* 소셜 로그인 */}
        <div className="pt-3">
          <div className="flex justify-center space-x-6">
            <div className="w-[50px] h-[50px] border border-gray-200 rounded-full flex items-center justify-center hover:shadow-md transition-all duration-200">
              <GoogleLogin
                onSuccess={handleGoogleLoginSuccess}
                onError={handleGoogleLoginError}
                useOneTap
                type="icon"
                theme="filled_blue"
                shape="circle"
                size="large"
              />
            </div>
            {/* <IconButton
            icon={<Image src="/naver.png" alt="Naver" width={50} height={50} unoptimized />}
            color="none"
            dimensions={{ width: 50, height: 50 }}
            className="border border-gray-200 hover:shadow-md"
            onClick={handleNaverLogin}
          /> */}
            <IconButton
              icon={
                <Image
                  src="/kakao.png"
                  alt="Kakao"
                  width={50}
                  height={50}
                  unoptimized
                />
              }
              color="none"
              dimensions={{ width: 50, height: 50 }}
              className="border border-gray-200 hover:shadow-md"
              onClick={handleKakaoLogin}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
