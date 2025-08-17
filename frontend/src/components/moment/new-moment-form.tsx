"use client";
import BoxedButton from "@/components/atoms/boxed-button";
import ImageComponent from "@/components/atoms/image";
import Input from "@/components/atoms/input";
import { CloseIcon } from "@/components/icons/icons";
import { MomentDto, CreateMomentRequest, MomentData } from "@/types";
import { getUserId } from "@/stores/userStore";
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { createMoment } from "@/api/moments";
import { getUserSubscriptions } from "@/stores/programStore";
import { devError, devLog } from "@/utils/logger";
import {
  validateFiles,
  validateText,
  validateForm,
  FILE_LIMITS,
  TEXT_LIMITS,
  showValidationErrors,
  summarizeErrors,
} from "@/utils/validation";
import { useToast } from "@/utils/toast";

const NewMomentForm = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1rem;
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 0.5rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  flex-direction: row;
  gap: 1rem;
  justify-content: center;
  width: 100%;
`;

const ImagePreviewContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
`;

const ImagePreview = styled.div`
  position: relative;
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e0e0e0;
  align-content: center;
`;

const RemoveButton = styled.button`
  position: absolute;
  top: 2px;
  right: 2px;
  background-color: rgba(255, 0, 0, 0.8);
  color: white;
  border: none;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  font-size: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ErrorMessage = styled.div`
  color: #dc2626;
  font-size: 0.875rem;
  margin-top: 0.5rem;
  padding: 0.5rem;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 0.375rem;
  white-space: pre-line;
  max-height: 200px;
  overflow-y: auto;
`;

const ErrorSummary = styled.div`
  color: #dc2626;
  font-size: 0.875rem;
  margin-top: 0.5rem;
  padding: 0.5rem;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 0.375rem;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ErrorDetail = styled.div<{ show: boolean }>`
  color: #dc2626;
  font-size: 0.875rem;
  margin-top: 0.5rem;
  padding: 0.5rem;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 0.375rem;
  white-space: pre-line;
  height: 100%;
  display: ${(props) => (props.show ? "block" : "none")};
`;

const FileInfo = styled.div`
  color: #6b7280;
  font-size: 0.875rem;
  margin-top: 0.5rem;
`;

interface NewMomentFormProps {
  onSubmit: (moment: MomentDto | null, images: File[]) => Promise<void>;
  onCancel: () => void;
  programId?: number;
}

export default function NewMomentFormComponent({
  programId,
  onSubmit,
  onCancel,
}: NewMomentFormProps) {
  const [moment, setMoment] = useState<Partial<MomentDto>>({
    title: "",
    content: "",
  });
  const [postImg, setPostImg] = useState<File[]>([]);
  const [previewImg, setPreviewImg] = useState<string[]>([]);
  const [isWriting, setIsWriting] = useState(false);
  const [fileUploadError, setFileUploadError] = useState<string>("");
  const [showFileErrorDetail, setShowFileErrorDetail] = useState(false);
  const [formErrors, setFormErrors] = useState<{
    title?: string;
    content?: string;
    category?: string;
  }>({});
  const { success, error: showError } = useToast();

  // 폼 유효성 검사 함수
  const validateFormFields = () => {
    const validations = {
      title: validateText(
        moment.title || "",
        TEXT_LIMITS.MAX_TITLE_LENGTH,
        "제목"
      ),
      content: validateText(
        moment.content || "",
        TEXT_LIMITS.MAX_CONTENT_LENGTH,
        "내용"
      ),
      category: moment.type
        ? { isValid: true }
        : { isValid: false, error: "카테고리를 선택해주세요." },
    };

    const result = validateForm(validations);
    setFormErrors(result.errors);
    return result.isValid;
  };

  // 모든 필수 필드가 입력되었는지 확인
  const isAllRequiredFieldsFilled = () => {
    return !!(moment.title?.trim() && moment.content?.trim() && moment.type);
  };

  // 입력 필드 변경 시 에러 초기화
  const handleInputChange = (field: keyof typeof moment, value: string) => {
    setMoment((prev) => ({ ...prev, [field]: value }));

    // 해당 필드의 에러 초기화
    if (formErrors[field as keyof typeof formErrors]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // postImg 상태 변화 추적 (디버깅용 - 필요시 주석 해제)
  // useEffect(() => {
  //   devLog("postImg 상태가 변경되었습니다:", postImg);
  //   devLog("postImg 길이:", postImg.length);
  //   if (postImg.length > 0) {
  //     devLog(
  //       "postImg 파일들:",
  //       postImg.map((file) => ({
  //         name: file.name,
  //         size: file.size,
  //         type: file.type,
  //       }))
  //     );
  //   }
  // }, [postImg]);

  const uploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileArr = e.target.files;
    if (!fileArr) return;

    const files = Array.from(fileArr);

    // 파일 유효성 검사
    const validation = await validateFiles(files, postImg.length);

    if (!validation.isValid) {
      // 즉시 toast로 알림 (사용자에게 빠른 피드백)
      showError(
        `파일 업로드 실패: ${validation.errors.length}개 파일에 문제가 있습니다.`
      );

      // 폼에도 에러 표시 (지속적 확인용) - 요약된 형태로
      const errorSummary = summarizeErrors(validation.errors, 3);
      setFileUploadError(errorSummary.details);
      if (e.target) e.target.value = "";
      return;
    }

    // 성공 시 toast 알림
    if (validation.validFiles.length > 0) {
      success(
        `${validation.validFiles.length}개 파일이 성공적으로 추가되었습니다.`
      );
    }

    // 에러 메시지 초기화
    setFileUploadError("");
    setShowFileErrorDetail(false);

    setPostImg((prev) => {
      const newPostImg = [...prev, ...validation.validFiles];
      return newPostImg;
    });

    validation.validFiles.forEach((file) => {
      const fileRead = new FileReader();
      fileRead.onload = function () {
        setPreviewImg((prev) => [...prev, fileRead.result as string]);
      };
      fileRead.readAsDataURL(file);
    });

    // input 초기화
    if (e.target) e.target.value = "";
  };

  const removeImage = (index: number) => {
    setPostImg((prev) => prev.filter((_, i) => i !== index));
    setPreviewImg((prev) => prev.filter((_, i) => i !== index));
    setFileUploadError(""); // 이미지 제거 시 에러 메시지도 초기화
    setShowFileErrorDetail(false);
  };

  const handleSubmit = async () => {
    const userId = getUserId();
    if (!userId) {
      showError("사용자 ID를 찾을 수 없습니다.");
      return;
    }

    if (!programId) {
      showError("프로그램 ID가 필요합니다.");
      return;
    }

    // 폼 유효성 검사
    if (!validateFormFields()) {
      showValidationErrors(formErrors, showError);
      return;
    }

    // 파일 에러가 있으면 제출 방지
    if (fileUploadError) {
      showError("파일 업로드 에러가 있습니다.");
      return;
    }

    setIsWriting(true);

    // CreateMomentRequest 구조에 맞게 데이터 생성
    const momentData: MomentData = {
      userId: Number(userId),
      programId: programId,
      title: moment.title!,
      content: moment.content!,
      momentType: moment.type || "FREE", // 기본값 설정
    };

    const createRequest: CreateMomentRequest = {
      data: momentData,
      files: postImg.length > 0 ? postImg : undefined,
    };

    try {
      const res = await createMoment(createRequest);

      if (res.success) {
        success("모멘트가 성공적으로 작성되었습니다.");
        window.dispatchEvent(
          new CustomEvent("momentCreated", {
            detail: { programId: programId },
          })
        );
        // 성공 시 모달 닫기
        onCancel();
      } else {
        showError(res.error || "모멘트 작성에 실패했습니다.");
      }
    } catch (error) {
      showError("모멘트 생성 중 오류가 발생했습니다.");
      devError("모멘트 생성 오류:", error);
    } finally {
      setIsWriting(false);
    }
  };

  const subscribes = getUserSubscriptions();
  return (
    <>
      <NewMomentForm>
        <div>
          <Input
            type="select"
            placeholder="카테고리 *"
            onChange={(e) => {
              const value = e.target.value;
              if (value) {
                handleInputChange(
                  "type",
                  value as "INFO" | "QUESTION" | "FREE"
                );
              } else {
                setMoment((prev) => ({ ...prev, type: undefined }));
              }
            }}
            options={[
              { value: "INFO", label: "정보" },
              { value: "QUESTION", label: "질문" },
              { value: "FREE", label: "자유" },
            ]}
            required
          />
          {formErrors.category && (
            <ErrorMessage style={{ marginTop: "0.25rem" }}>
              {formErrors.category}
            </ErrorMessage>
          )}
        </div>
        <div>
          <Input
            type="text"
            placeholder="제목 *"
            value={moment.title || ""}
            onChange={(e) => handleInputChange("title", e.target.value)}
            maxLength={TEXT_LIMITS.MAX_TITLE_LENGTH}
            required
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "0.25rem",
            }}
          >
            {formErrors.title && (
              <ErrorMessage style={{ margin: 0, flex: 1 }}>
                {formErrors.title}
              </ErrorMessage>
            )}
            <div
              style={{
                color: "#6b7280",
                fontSize: "0.75rem",
                marginLeft: "auto",
              }}
            >
              {moment.title?.length || 0}/{TEXT_LIMITS.MAX_TITLE_LENGTH}
            </div>
          </div>
        </div>
        <div>
          <Input
            type="textarea"
            placeholder="내용 *"
            value={moment.content || ""}
            onChange={(e) => {
              const value = e.target.value;
              // 클라이언트 사이드에서 길이 제한
              if (value.length <= TEXT_LIMITS.MAX_CONTENT_LENGTH) {
                handleInputChange("content", value);
              }
            }}
            rows={8}
            required
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "0.25rem",
            }}
          >
            {formErrors.content && (
              <ErrorMessage style={{ margin: 0, flex: 1 }}>
                {formErrors.content}
              </ErrorMessage>
            )}
            <div
              style={{
                color: "#6b7280",
                fontSize: "0.75rem",
                marginLeft: "auto",
              }}
            >
              {moment.content?.length || 0}/{TEXT_LIMITS.MAX_CONTENT_LENGTH}
            </div>
          </div>
        </div>
        <div>
          <Input
            type="file"
            onChange={uploadFile}
            multiple
            accept="image/*"
            maxLength={5}
          />
          <div
            style={{
              fontSize: "0.75rem",
              color: "#6b7280",
              marginTop: "0.25rem",
            }}
          >
            * 이미지 첨부는 선택사항입니다
          </div>
        </div>
        <FileInfo>
          • 최대 10MB까지의 이미지 파일만 업로드 가능합니다 (JPG, PNG, GIF 등)
          <br />• 현재 {postImg.length}/{FILE_LIMITS.MAX_FILE_COUNT}개 선택됨
        </FileInfo>
        {fileUploadError && (
          <>
            <ErrorSummary
              onClick={() => setShowFileErrorDetail(!showFileErrorDetail)}
            >
              <span>파일 업로드 오류가 있습니다. (클릭하여 상세보기)</span>
              <span>{showFileErrorDetail ? "▼" : "▶"}</span>
            </ErrorSummary>
            <ErrorDetail show={showFileErrorDetail}>
              {fileUploadError}
            </ErrorDetail>
          </>
        )}
        {previewImg.length > 0 && (
          <ImagePreviewContainer>
            {previewImg.map((img, index) => (
              <ImagePreview key={index}>
                <ImageComponent
                  src={img}
                  alt={`Preview ${index + 1}`}
                  variant="preview"
                />
                <RemoveButton onClick={() => removeImage(index)}>
                  <CloseIcon />
                </RemoveButton>
              </ImagePreview>
            ))}
          </ImagePreviewContainer>
        )}
      </NewMomentForm>
      <ButtonGroup>
        <BoxedButton
          variant="filled"
          color="orange"
          size="lg"
          onClick={handleSubmit}
          disabled={
            isWriting ||
            !!fileUploadError ||
            Object.keys(formErrors).some(
              (key) => formErrors[key as keyof typeof formErrors]
            ) ||
            !isAllRequiredFieldsFilled()
          }
          className="w-full"
        >
          <div>
            {isAllRequiredFieldsFilled()
              ? "모멘트 작성"
              : "필수 항목을 입력해주세요"}
          </div>
        </BoxedButton>
        <BoxedButton
          variant="filled"
          size="lg"
          onClick={onCancel}
          className="w-full"
        >
          <div>취소</div>
        </BoxedButton>
      </ButtonGroup>
    </>
  );
}
