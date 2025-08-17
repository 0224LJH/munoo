"use client";

import TicketDecoSection from "@/components/ticket/ticket-deco-section";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import MobileNotAllowedOverlay from "@/components/organisms/mobile-not-allowed-overlay";

export default function TicketPage() {
  const searchParams = useSearchParams();
  const programId = searchParams.get("programId");
  const ticketId = searchParams.get("ticketId");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // 화면 크기 체크 함수
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 1024); // 1024px 미만을 모바일/태블릿으로 판단
    };

    // 초기 체크
    checkScreenSize();

    // 리사이즈 이벤트 리스너 추가
    window.addEventListener("resize", checkScreenSize);

    // 클린업
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // 모바일/태블릿 제한 화면
  if (isMobile) {
    return (
      <MobileNotAllowedOverlay>
        <div>
          <TicketDecoSection
            programId={Number(programId)}
            ticketId={ticketId as string}
          />
        </div>
      </MobileNotAllowedOverlay>
    );
  }

  return (
    <div>
      <TicketDecoSection
        programId={Number(programId)}
        ticketId={ticketId as string}
      />
    </div>
  );
}
