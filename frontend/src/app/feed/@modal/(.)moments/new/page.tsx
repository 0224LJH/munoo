"use client";

import NewMomentPageComponent from "@/components/moment/new-moment-page";
import React from "react";
import styled from "styled-components";
import { useSearchParams } from "next/navigation";

const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  z-index: 30;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
`;

export default function NewMomentModalPage() {
  const searchParams = useSearchParams();
  const programId = searchParams.get("programId");

  return (
    <Overlay>
      <NewMomentPageComponent
        programId={programId ? parseInt(programId) : undefined}
      />
    </Overlay>
  );
}
