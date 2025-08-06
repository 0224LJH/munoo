"use client";
import BoxedButton from "@/components/atoms/boxed-button";
import ImageComponent from "@/components/atoms/image";
import Input from "@/components/atoms/input";
import { CloseIcon } from "@/components/icons/icons";
import { mockPrograms } from "@/data/mock-program-data";
import { MomentListItem } from "@/types";
import React, { useState } from "react";
import styled from "styled-components";

const NewMomentForm = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  flex-direction: row;
  gap: 1rem;
  justify-content: flex-end;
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

interface NewMomentFormProps {
  onSubmit: (moment: MomentListItem | null, images: File[]) => void;
  onCancel: () => void;
  programId?: number;
}

export default function NewMomentFormComponent({
  onSubmit,
  onCancel,
  programId,
}: NewMomentFormProps) {
  const [moment, setMoment] = useState<MomentListItem | null>(null);
  const [postImg, setPostImg] = useState<File[]>([]);
  const [previewImg, setPreviewImg] = useState<string[]>([]);

  const uploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileArr = e.target.files;
    if (!fileArr) return;

    const files = Array.from(fileArr);
    setPostImg((prev) => [...prev, ...files]);

    files.forEach((file) => {
      const fileRead = new FileReader();
      fileRead.onload = function () {
        setPreviewImg((prev) => [...prev, fileRead.result as string]);
      };
      fileRead.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setPostImg((prev) => prev.filter((_, i) => i !== index));
    setPreviewImg((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    // programId를 포함한 모멘트 데이터 생성
    const momentData = {
      ...moment,
      program_id: programId,
    } as MomentListItem;

    onSubmit(momentData, postImg);
  };
  const programName = programId
    ? mockPrograms.find((p) => p.id === programId)?.name
    : "";
  return (
    <>
      <NewMomentForm>
        {programId && (
          <div
            style={{
              padding: "0.5rem",
              backgroundColor: "#f0f0f0",
              borderRadius: "4px",
              marginBottom: "1rem",
              fontSize: "0.9rem",
              color: "#666",
            }}
          >
            작성 채널 : {programName}
          </div>
        )}
        <Input
          type="select"
          placeholder="Category"
          onChange={() => {}}
          options={[
            { value: "info", label: "정보" },
            { value: "question", label: "질문" },
            { value: "free", label: "자유" },
          ]}
          required
        />
        <Input type="text" placeholder="Title" onChange={() => {}} />
        <Input type="textarea" placeholder="Content" onChange={() => {}} />
        <Input
          type="file"
          placeholder="Images"
          onChange={uploadFile}
          multiple
          accept="image/*"
        />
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
          size="sm"
          onClick={handleSubmit}
        >
          <div>작성</div>
        </BoxedButton>
        <BoxedButton variant="filled" size="sm" onClick={onCancel}>
          <div>취소</div>
        </BoxedButton>
      </ButtonGroup>
    </>
  );
}
