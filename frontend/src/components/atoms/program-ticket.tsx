import React, { useEffect, useRef } from "react";
import { ticketSVG } from "@/utils/ticket-svg";

export interface TicketProps {
  ticketId?: string;
  ticketType?: string;
  backgroundImageUrl?: string;
  backgroundColor?: string;
  isHorizontal?: boolean;
  isFront?: boolean;
  className?: string;
  textColor?: string;
  attendanceDate?: string;
  review?: string;
  programName?: string;
  artistName?: string;
  artistId?: string;
  programId?: string;
  onBarcodeClick?: () => void;
  onFrontMediaLoaded?: () => void;
}

const ProgramTicket: React.FC<TicketProps> = ({
  isHorizontal = false,
  ticketType,
  backgroundImageUrl,
  isFront,
  className = "",
  backgroundColor = "#ffffff",
  textColor = "#333333",
  review,
  programName,
  attendanceDate = "2025.07.28",
  onBarcodeClick,
  onFrontMediaLoaded,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoContainerId = `video-container-${Math.random()
    .toString(36)
    .substr(2, 9)}`;

  // 비디오 요소 생성 및 관리
  useEffect(() => {
    const isVideo = backgroundImageUrl?.includes("animated_program");
    if (!isVideo) {
      // 비디오가 아니면 기존 비디오 요소 정리
      if (videoRef.current) {
        videoRef.current.remove();
        videoRef.current = null;
      }
      return;
    }

    // 비디오 요소가 없으면 생성
    if (!videoRef.current) {
      const video = document.createElement("video");
      video.style.width = "100%";
      video.style.height = "100%";
      video.style.objectFit = "cover";
      video.autoplay = true;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "auto";

      // 로딩 완료 이벤트 등록
      const handleCanPlay = () => {
        onFrontMediaLoaded?.();
      };
      video.addEventListener("canplay", handleCanPlay, { once: true });
      video.addEventListener("loadeddata", handleCanPlay, { once: true });
      video.addEventListener("error", handleCanPlay, { once: true });

      videoRef.current = video;
    }

    // 비디오 소스 업데이트
    if (videoRef.current.src !== backgroundImageUrl && backgroundImageUrl) {
      videoRef.current.src = backgroundImageUrl;
    }

    // 컨테이너에 비디오 마운트
    const container = document.getElementById(videoContainerId);
    if (
      container &&
      videoRef.current &&
      !container.contains(videoRef.current)
    ) {
      container.innerHTML = "";
      container.appendChild(videoRef.current);
    }

    return () => {
      // 컨테이너만 정리, 비디오 요소는 재사용을 위해 유지
      const container = document.getElementById(videoContainerId);
      if (container) {
        container.innerHTML = "";
      }
    };
  }, [backgroundImageUrl, videoContainerId, onFrontMediaLoaded]);

  // ticketType이 유효한지 확인
  if (!ticketType || !["BART", "TANFI", "CAN", "MENDO"].includes(ticketType)) {
    return <div>Invalid ticket type</div>;
  }

  return (
    <div className={className} style={{ border: "none", outline: "none" }}>
      {ticketSVG({
        ticketType: ticketType as "BART" | "TANFI" | "CAN" | "MENDO",
        isHorizontal,
        isFront: isFront || false,
        backgroundColor,
        textColor,
        backgroundImageUrl,
        programName,
        attendanceDate,
        review,
        onBarcodeClick,
        className,
        onFrontMediaLoaded,
        videoContainerId,
      })}
    </div>
  );
};

export default ProgramTicket;
