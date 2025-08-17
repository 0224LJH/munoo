"use client";

import React, { useState, useEffect, useRef } from "react";
import BoxedButton from "../atoms/boxed-button";
import { ProgramDetailDto, TicketCreate } from "@/types";
import SectionTitle from "../atoms/section-title";
import { UploadIcon } from "../icons/icons";
import Image from "next/image";
import { useUserStore } from "@/stores/userStore";
import { showErrorGlobal, showSuccessGlobal } from "@/utils/toast";
import { getApiUrl } from "@/utils/config";
import { useRouter } from "next/navigation";
import { createTicket, updateTicket } from "@/api/tickets";
import { devLog } from "@/utils/logger";

interface ProgramTicketDecoFormProps {
  program: ProgramDetailDto;
  onComplete?: () => void;
  onCancel?: () => void;
  onFrontBackChange?: (isFront: boolean) => void;
  onTicketTypeChange?: (ticketType: "BART" | "TANFI" | "CAN" | "MENDO") => void;
  onBackgroundImageChange?: (imageUrl?: string) => void;
  onDateChange?: (date: string) => void;
  onReviewChange?: (review: string) => void;
  onBackgroundColorChange?: (color: string) => void;
  onTextColorChange?: (color: string) => void;
  mode?: "create" | "edit";
  ticketId?: string;
  initialTicket?: TicketCreate;
  initialTicketType?: "BART" | "TANFI" | "CAN" | "MENDO";
}

export default function ProgramTicketDecoForm({
  program,
  onComplete,
  onFrontBackChange,
  onTicketTypeChange,
  onBackgroundImageChange,
  onDateChange,
  onReviewChange,
  onBackgroundColorChange,
  onTextColorChange,
  mode = "create",
  ticketId,
  initialTicket,
  initialTicketType,
}: ProgramTicketDecoFormProps) {
  const { user } = useUserStore();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedOption, setSelectedOption] = useState<
    "poster" | "upload" | null
  >("poster");
  const [isFront, setIsFront] = useState<boolean>(true);
  const [selectedTicketType, setSelectedTicketType] = useState<
    "BART" | "TANFI" | "CAN" | "MENDO"
  >("BART");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [review, setReview] = useState<string>("");
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [backgroundColor, setBackgroundColor] = useState<string>("#ffffff");
  const [textColor, setTextColor] = useState<string>("#333333");
  const [currentStep, setCurrentStep] = useState<number>(1);
  // 이미지 로딩 스피너는 상위(ticket-deco-section)에서만 관리

  const router = useRouter();

  const [backgroundImageUrl, setBackgroundImageUrl] = useState<
    string | undefined
  >(() => {
    // 초기값 설정 - 애니메이티드 포스터 우선, 없으면 썸네일 사용
    if (initialTicket?.backgroundImageUrl) {
      const raw = initialTicket.backgroundImageUrl;
      if (
        raw.startsWith("http://") ||
        raw.startsWith("https://") ||
        raw.startsWith("/api/file/image/")
      ) {
        return raw.startsWith("/") ? getApiUrl(raw) : raw;
      }
      return getApiUrl(`/api/file/image/${raw}`);
    }
    if (program.animatedPosterUrl) {
      return getApiUrl(`/api/file/image/${program.animatedPosterUrl}`);
    }
    if (program.thumbnailUrl) {
      return getApiUrl(`/api/file/image/${program.thumbnailUrl}`);
    }
    return undefined;
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 편집 모드 초기값 세팅
  useEffect(() => {
    if (mode === "edit" && initialTicket) {
      devLog("initialTicket", initialTicket);
      if (initialTicket.ticketType) {
        const t = initialTicket.ticketType as
          | "BART"
          | "TANFI"
          | "CAN"
          | "MENDO";
        setSelectedTicketType(t);
        onTicketTypeChange?.(t);
      }

      setSelectedDate(
        initialTicket.attendanceDate?.replace("00:00:00", "") ?? ""
      );

      if (typeof initialTicket.review === "string")
        setReview(initialTicket.review);
      if (initialTicket.backgroundColor)
        setBackgroundColor(initialTicket.backgroundColor);
      if (initialTicket.textColor) setTextColor(initialTicket.textColor);
      // 배경 이미지가 있으면 기본 옵션을 poster로 유지 (업로드 변경 시 upload로 전환)
      setSelectedOption("poster");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, initialTicket?.ticketType, initialTicket?.attendanceDate]);

  // 생성/수정 공통: 초기 티켓 타입 프리셋이 있으면 반영
  useEffect(() => {
    if (initialTicketType) {
      setSelectedTicketType(initialTicketType);
      onTicketTypeChange?.(initialTicketType);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTicketType]);

  // 날짜 옵션 생성 헬퍼 함수
  const generateDateOptions = (
    startDate: string,
    endDate: string
  ): string[] => {
    const dates: string[] = [];
    const start = new Date(startDate);
    const end = new Date(endDate);

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      dates.push(d.toISOString().split("T")[0]);
    }

    return dates;
  };

  // 초기 이미지 설정
  useEffect(() => {
    if (backgroundImageUrl) {
      onBackgroundImageChange?.(backgroundImageUrl);
    }
  }, [backgroundImageUrl, onBackgroundImageChange]);

  // 이미지 로딩 스피너는 상위에서 처리

  const handlePosterSelect = () => {
    setSelectedOption("poster");
    setSelectedFile(null);
    // 파일 input 초기화
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    // 포스터 이미지 사용: 애니메이티드 우선, 없으면 썸네일
    if (program.animatedPosterUrl) {
      const imageUrl = getApiUrl(
        `/api/file/image/${program.animatedPosterUrl}`
      );
      setBackgroundImageUrl(imageUrl);
      onBackgroundImageChange?.(imageUrl);
    } else if (program.thumbnailUrl) {
      const imageUrl = getApiUrl(`/api/file/image/${program.thumbnailUrl}`);
      setBackgroundImageUrl(imageUrl);
      onBackgroundImageChange?.(imageUrl);
    }
  };

  // 파일 업로드 버튼 클릭
  const handleUploadSelect = () => {
    // 기존 이미지는 유지하고 파일 선택만 처리
    fileInputRef.current?.click();
  };

  // 파일 업로드
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    devLog("파일 선택됨:", file); // 디버깅용

    if (!file) {
      devLog("파일이 선택되지 않음");
      return;
    }

    // 파일 타입 검증
    if (!file.type?.startsWith("image/")) {
      devLog("이미지 파일이 아님:", file.type);
      showErrorGlobal("이미지 파일만 업로드할 수 있습니다.");
      return;
    }

    // 파일 크기 검증 (최대 10MB)
    if (file.size > 10 * 1024 * 1024) {
      devLog("파일 크기 초과:", file.size);
      showErrorGlobal("이미지 파일 크기는 10MB를 초과할 수 없습니다.");
      return;
    }

    // 파일 업로드 처리
    setSelectedOption("upload"); // 파일 선택 완료 시 옵션을 upload로 설정
    setSelectedFile(file);
    const imageUrl = URL.createObjectURL(file);
    setBackgroundImageUrl(imageUrl);
    onBackgroundImageChange?.(imageUrl);

    // 파일 input 초기화 (같은 파일을 다시 선택할 수 있도록)
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // 앞면/뒷면 탭 클릭
  const handleFrontBackChange = (front: boolean) => {
    setIsFront(front);
    if (!front) {
      setCurrentStep(1); // 뒷면으로 전환 시 1단계로 초기화
    }
    onFrontBackChange?.(front);
  };

  // 티켓 프레임 선택
  const handleTicketTypeSelect = (
    ticketType: "BART" | "TANFI" | "CAN" | "MENDO"
  ) => {
    setSelectedTicketType(ticketType);
    onTicketTypeChange?.(ticketType);
  };

  // 날짜 선택
  const handleDateSelect = (date: string) => {
    setSelectedDate(date + "T00:00:00");
    onDateChange?.(date);
    setShowDatePicker(false);
  };

  // 후기 작성
  const handleReviewChange = (newReview: string) => {
    setReview(newReview);
    onReviewChange?.(newReview);
  };

  // 배경색 선택
  const handleBackgroundColorChange = (color: string) => {
    setBackgroundColor(color);
    onBackgroundColorChange?.(color);
  };

  // 텍스트 색상 선택
  const handleTextColorChange = (color: string) => {
    setTextColor(color);
    onTextColorChange?.(color);
  };

  // 다음 단계 버튼 클릭
  const handleNextStep = () => {
    if (currentStep === 3) {
      // 3단계에서 다음 단계를 클릭하면 완료
      onComplete?.();
    } else {
      setCurrentStep((prev) => Math.min(prev + 1, 3));
    }
  };

  // 이전 단계 버튼 클릭
  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  // 생성/수정 제출
  const handleSubmit = async () => {
    if (!user?.userId) {
      showErrorGlobal("로그인이 필요합니다.");
      return;
    }

    setIsLoading(true);
    try {
      let finalBackgroundImageUrl = backgroundImageUrl;
      let fileToUpload: File | undefined = undefined;

      // 포스터 이미지를 사용하는 경우 URL을 그대로 사용
      if (selectedOption === "poster") {
        if (program.animatedPosterUrl) {
          finalBackgroundImageUrl = program.animatedPosterUrl;
        } else if (program.thumbnailUrl) {
          finalBackgroundImageUrl = program.thumbnailUrl;
        }
      }

      // 직접 업로드한 파일이 있는 경우
      if (selectedOption === "upload" && selectedFile) {
        fileToUpload = selectedFile;
        // 파일 업로드를 사용할 때 서버가 파일로 처리하도록 경로는 비움
        finalBackgroundImageUrl = "";
      } else if (selectedOption === "upload" && !selectedFile) {
        // 업로드 옵션인데 새 파일을 선택하지 않은 경우
        if (mode === "create") {
          showErrorGlobal("이미지를 업로드하세요.");
          setIsLoading(false);
          return;
        }
        // 편집 모드에서는 기존 이미지를 유지하기 위해 undefined로 두어 필드를 생략
        finalBackgroundImageUrl = undefined;
      }

      const ticketData: TicketCreate = {
        ticketType: selectedTicketType,
        backgroundColor: backgroundColor,
        textColor: textColor,
        isHorizontal: false, // 기본값으로 세로 티켓
        artistId: 1,
        review: review,
        programId: program.id.toString(),
        attendanceDate: selectedDate,
      };

      // backgroundImageUrl은 정의된 경우에만 포함 (특히 편집 시 변경 없으면 생략)
      if (typeof finalBackgroundImageUrl !== "undefined") {
        ticketData.backgroundImageUrl = finalBackgroundImageUrl;
      }

      devLog("최종 formdata", ticketData);

      if (mode === "edit" && ticketId) {
        if (ticketData.attendanceDate && !ticketData.attendanceDate.includes("T")) {
          ticketData.attendanceDate = ticketData.attendanceDate.trim() + "T00:00:00";
        }
        const res = await updateTicket(
          user.userId,
          ticketId,
          ticketData,
          fileToUpload
        );

        if (res.status === 200) {
          showSuccessGlobal("티켓 수정이 완료되었습니다.");
        } else {
          showErrorGlobal("티켓 수정에 실패했습니다. 다시 시도해주세요.");
        }
      } else {
        const res = await createTicket(user.userId, ticketData, fileToUpload);
        if (res.status === 201) {
          showSuccessGlobal("티켓 생성이 완료되었습니다.");
        } else {
          showErrorGlobal("티켓 생성에 실패했습니다. 다시 시도해주세요.");
        }
      }

      router.push(`/profile?userId=${user.userId}`); // 티켓 생성 성공 시 프로필 페이지로 이동
    } catch {
      showErrorGlobal(
        mode === "edit"
          ? "티켓 수정에 실패했습니다. 다시 시도해주세요."
          : "티켓 생성에 실패했습니다. 다시 시도해주세요."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[600px] w-96 flex flex-col bg-white rounded-lg shadow-lg">
      {/* 헤더 영역 */}
      <div className="flex-shrink-0 p-6 pb-4">
        <SectionTitle className="text-black mb-6 text-center">
          티켓 꾸미기
        </SectionTitle>

        {/* 앞면/뒷면 탭 네비게이션 */}
        <div className="flex rounded-lg p-1">
          <button
            onClick={() => handleFrontBackChange(true)}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 cursor-pointer ${
              isFront ? "text-orange-500" : " hover:text-gray-900"
            }`}
          >
            앞면
          </button>
          <button
            onClick={() => handleFrontBackChange(false)}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 cursor-pointer ${
              !isFront
                ? "text-orange-500 "
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            뒷면
          </button>
        </div>
      </div>

      {/* 메인 콘텐츠 영역 */}
      <div className="flex-1 flex flex-col p-6 pt-0 justify-center">
        {isFront ? (
          // 앞면 UI
          <div className="flex-1 flex flex-col">
            {/* 사진 선택 섹션 */}
            <div className="flex flex-col">
              <h4 className="text-black  font-normal mb-4">사진 선택</h4>

              <div className="flex flex-row gap-4 w-full">
                {/* 포스터 사진 사용 버튼 */}
                {selectedOption === "poster" ? (
                  <BoxedButton
                    onClick={handlePosterSelect}
                    className={
                      "w-full py-3 px-4 text-center transition-all duration-200"
                    }
                    variant="filled"
                    color="orange"
                  >
                    포스터 사진 사용
                  </BoxedButton>
                ) : (
                  <BoxedButton
                    onClick={handlePosterSelect}
                    className={
                      "w-full py-3 px-4 text-center transition-all duration-200"
                    }
                    variant="outline"
                    color="gray"
                  >
                    포스터 사진 사용
                  </BoxedButton>
                )}

                {/* 직접 업로드 버튼 */}
                <div className="w-full">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    ref={fileInputRef}
                  />
                  <button
                    onClick={handleUploadSelect}
                    className={`w-full py-3 px-4 text-center transition-all duration-200 rounded-xl ${
                      selectedOption === "upload"
                        ? "bg-orange-500 text-white"
                        : "bg-gray-100 text-black hover:bg-gray-200"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <UploadIcon />
                      직접 업로드
                    </div>
                  </button>
                </div>
              </div>
            </div>
            {selectedFile && (
              <div className="mt-2 text-xs text-gray-500 text-center">
                선택된 파일: {selectedFile.name}
              </div>
            )}

            {/* 이미지 로딩 스피너는 상위 티켓 영역에서만 표시 */}

            {/* 티켓 프레임 선택 섹션 */}
            <div className="flex-1 flex flex-col mt-6">
              <h4 className="text-black font-normal mb-4">티켓 프레임 선택</h4>
              <div className="flex flex-row gap-4 flex-1 items-center justify-center">
                <button
                  onClick={() => handleTicketTypeSelect("BART")}
                  className={`w-16 h-16 flex items-center justify-center rounded-lg transition-all duration-200 hover:scale-110 cursor-pointer ${
                    selectedTicketType === "BART" ? "scale-110" : ""
                  }`}
                >
                  <Image
                    src="/program-ticket-bart.png"
                    alt="티켓 프레임"
                    width={40}
                    height={40}
                    className="object-contain w-30 h-30"
                    priority
                  />
                </button>
                <button
                  onClick={() => handleTicketTypeSelect("TANFI")}
                  className={`w-16 h-16 flex items-center justify-center rounded-lg transition-all duration-200 hover:scale-110 cursor-pointer ${
                    selectedTicketType === "TANFI" ? "scale-110" : ""
                  }`}
                >
                  <Image
                    src="/program-ticket-tanfi.png"
                    alt="티켓 프레임"
                    width={40}
                    height={40}
                    className="object-contain w-30 h-30"
                  />
                </button>
                <button
                  onClick={() => handleTicketTypeSelect("CAN")}
                  className={`w-16 h-16 flex items-center justify-center rounded-lg transition-all duration-200 hover:scale-110 cursor-pointer ${
                    selectedTicketType === "CAN" ? "scale-110" : ""
                  }`}
                >
                  <Image
                    src="/program-ticket-can.png"
                    alt="티켓 프레임"
                    width={40}
                    height={40}
                    className="object-contain w-30 h-30"
                  />
                </button>
                <button
                  onClick={() => handleTicketTypeSelect("MENDO")}
                  className={`w-16 h-16 flex items-center justify-center rounded-lg transition-all duration-200 hover:scale-110 cursor-pointer ${
                    selectedTicketType === "MENDO" ? "scale-110" : ""
                  }`}
                >
                  <Image
                    src="/program-ticket-mendo.png"
                    alt="티켓 프레임"
                    width={40}
                    height={40}
                    className="object-contain w-30 h-30"
                  />
                </button>
              </div>
            </div>
          </div>
        ) : (
          // 뒷면 UI
          <div className="flex-1 flex flex-col space-y-6">
            {/* 단계 표시 */}
            <div className="flex items-center justify-center mb-4">
              <div className="flex items-center space-x-2">
                {[1, 2, 3].map((step) => (
                  <div key={step} className="flex items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        currentStep >= step
                          ? "bg-orange-500 text-white"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {step}
                    </div>
                    {step < 3 && (
                      <div
                        className={`w-8 h-1 mx-2 ${
                          currentStep > step ? "bg-orange-500" : "bg-gray-200"
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 단계별 콘텐츠 */}
            {currentStep === 1 && (
              <div className="flex-1 flex flex-col">
                <h4 className="text-black font-normal mb-4">날짜 선택</h4>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowDatePicker(!showDatePicker)}
                    className="flex-1 py-3 px-4 text-center transition-all duration-200 rounded-xl bg-gray-100 text-black hover:bg-gray-200"
                  >
                    {selectedDate
                      ? `[선택 날짜] ${selectedDate.replace("T00:00:00", "")}`
                      : "날짜를 선택하세요"}
                  </button>
                </div>

                {/* 날짜 선택기 */}
                {showDatePicker && (
                  <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg shadow-lg">
                    <div className="grid grid-cols-3 gap-2">
                      {generateDateOptions(
                        program.startDate,
                        program.endDate
                      ).map((date) => (
                        <button
                          key={date}
                          onClick={() => handleDateSelect(date)}
                          className="py-2 px-3 text-sm border border-gray-200 rounded hover:bg-orange-50 hover:border-orange-300 transition-colors"
                        >
                          {date}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {currentStep === 2 && (
              <div className="flex-1 flex flex-col">
                <h4 className="text-black font-normal mb-4">후기 작성</h4>
                <textarea
                  value={review}
                  onChange={(e) => handleReviewChange(e.target.value)}
                  placeholder="후기를 입력하세요"
                  className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-orange-500"
                  rows={6}
                  maxLength={140}
                />
                <div className="text-xs text-gray-500 text-right">
                  {review.length}/140
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="flex-1 flex flex-col">
                <div className="flex flex-col space-y-6">
                  {/* 배경색 선택 */}
                  <div className="flex flex-col">
                    <h5 className="text-black font-normal mb-2">배경색 선택</h5>
                    <div className="flex items-center gap-4">
                      <input
                        type="color"
                        value={backgroundColor}
                        onChange={(e) =>
                          handleBackgroundColorChange(e.target.value)
                        }
                        className="w-12 h-12 border border-gray-300 rounded-lg cursor-pointer"
                      />
                      <span className="text-sm text-gray-600">
                        {backgroundColor}
                      </span>
                    </div>
                  </div>

                  {/* 텍스트 색상 선택 */}
                  <div className="flex flex-col">
                    <h5 className="text-black font-normal mb-2">
                      텍스트 색상 선택
                    </h5>
                    <div className="flex items-center gap-4">
                      <input
                        type="color"
                        value={textColor}
                        onChange={(e) => handleTextColorChange(e.target.value)}
                        className="w-12 h-12 border border-gray-300 rounded-lg cursor-pointer"
                      />
                      <span className="text-sm text-gray-600">{textColor}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 버튼 영역 */}
      <div className="flex-shrink-0 p-6 pt-0">
        {isFront ? (
          // 앞면일 때는 버튼 없음
          <div className="text-center text-gray-500 text-sm">
            뒷면에서 티켓을 완성해주세요
          </div>
        ) : (
          // 뒷면일 때는 이전/다음 버튼
          <div className="flex gap-4">
            <BoxedButton
              onClick={handlePrevStep}
              className="flex-1 py-4 px-6 text-lg font-medium"
              variant="outline"
              color="gray"
              disabled={currentStep === 1}
            >
              이전 단계
            </BoxedButton>
            <BoxedButton
              onClick={currentStep === 3 ? handleSubmit : handleNextStep}
              className="flex-1 py-4 px-6 text-lg font-medium"
              variant="filled"
              color="orange"
              disabled={(currentStep === 1 && !selectedDate) || isLoading}
            >
              {isLoading
                ? mode === "edit"
                  ? "수정 중"
                  : "생성 중"
                : currentStep === 3
                ? mode === "edit"
                  ? "티켓 수정"
                  : "티켓 생성"
                : "다음 단계"}
            </BoxedButton>
          </div>
        )}
      </div>
    </div>
  );
}
