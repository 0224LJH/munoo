"use client";
import NewMomentFormComponent from "@/components/moment/new-moment-form";
import { MomentListItem } from "@/types";
import React, { useState, useEffect } from "react";
import styled from "styled-components";

const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
`;

const ModalContent = styled.div`
  background-color: white;
  border-radius: 8px;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
`;

const Title = styled.h2`
  margin-bottom: 1rem;
  font-size: 1.5rem;
  font-weight: bold;
  color: #333;
`;

interface NewMomentPageComponentProps {
  programId?: number;
}

export default function NewMomentPageComponent({
  programId,
}: NewMomentPageComponentProps) {
  const [moment, setMoment] = useState<MomentListItem | null>(null);

  // 컴포넌트 마운트 시 로그 출력 (디버깅용)
  useEffect(() => {
    console.log("NewMomentModal mounted - 모달이 열렸습니다!");
    console.log("Program ID:", programId);
  }, [programId]);

  const handleSubmitNewMoment = (
    momentData: MomentListItem | null,
    images: File[]
  ) => {
    // TODO: 모멘트 생성 로직 구현
    console.log("새 모멘트 생성:", momentData);
    console.log("Program ID:", programId);
    console.log("업로드된 이미지:", images);
    alert(`모멘트가 생성되었습니다! (Program ID: ${programId})`);
    window.history.back();
  };

  const handleCloseNewMoment = () => {
    // 모달 닫기 - 브라우저 뒤로가기
    console.log("모달 닫기");
    window.history.back();
  };

  return (
    <Overlay>
      <ModalContent>
        <Title>새 모먼트 작성</Title>
        <NewMomentFormComponent
          onSubmit={handleSubmitNewMoment}
          onCancel={handleCloseNewMoment}
          programId={programId}
        />
      </ModalContent>
    </Overlay>
  );
}
