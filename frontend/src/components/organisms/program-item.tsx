import React, { useEffect, useRef } from "react";
import ImageComponent from "../atoms/image";
import VideoComponent from "../atoms/video";
import { ProgramSummaryDto } from "@/types";
import { getApiUrl } from "@/utils/config";
import MarqueeText from "../atoms/marquee-text";

interface ProgramItemProps extends ProgramSummaryDto {
  description?: string;
  variant?: "card" | "list";
  onClick?: () => void;
  showVideo?: boolean; // ProgramList에서 hoveredId로 컨트롤
}

const ProgramItem: React.FC<ProgramItemProps> = ({
  name,
  thumbnailUrl,
  animatedPosterUrl,
  description,
  variant = "card",
  onClick,
  showVideo = false,
}) => {
  const isCard = variant === "card";

  const imageSrc = thumbnailUrl || undefined;

  const videoSrc = animatedPosterUrl
    ? getApiUrl(`/api/file/image/${animatedPosterUrl}`)
    : undefined;

  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    if (showVideo) {
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } else {
      v.pause();
      try {
        v.currentTime = 0;
      } catch {}
    }
  }, [showVideo]);

  return (
    <div
      onClick={onClick}
      style={{ ["--poster-w" as any]: "350px" } as React.CSSProperties}
      className={`cursor-pointer p-2 rounded-lg hover:bg-gray-50 transition select-none
      ${
        isCard
          ? "w-auto flex-shrink-0 flex flex-col items-center" // h-[350px] 제거, 세로 스택
          : "w-full flex gap-1 items-start"
      }
    `}
    >
      {(imageSrc || videoSrc) && (
        <div
          className="relative mx-auto rounded-lg overflow-hidden bg-gray-100"
          style={{
            width: "var(--poster-w)",
            height: "min(calc(var(--poster-w) * 4 / 3), 533px)",
            aspectRatio: "3 / 4",
          }} // 200 → 400 바꿔도 비율 유지
        >
          {imageSrc && (
            <ImageComponent
              variant="thumbnail"
              src={imageSrc}
              imgClassName="absolute inset-0 w-full h-full object-center"
              fill
              fit="fill"
              draggable={false}
  onDragStart={(e) => e.preventDefault()}
            />
          )}

          {videoSrc && (
            <VideoComponent
              ref={videoRef}
              src={videoSrc}
              autoPlay={false}
              loop
              muted
              playsInline
              preload="metadata"
              controls={false}
              // className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-150 ${
              //   showVideo ? "opacity-100" : "opacity-0"
              // }`}
              // // 혹시 내부에서 덮어쓰면 style로도 contain 강제
              // style={{ objectFit: "contain", objectPosition: "50% 50%" }}
              className={`absolute inset-0 w-full h-full object-fill object-center transition-opacity duration-150 ${
                showVideo ? "opacity-100" : "opacity-0"
              } pointer-events-none`}
              style={{ objectFit: "fill", objectPosition: "50% 50%" }}
            />
          )}
        </div>
      )}

      <div
        className={`${
          isCard ? "mt-2 text-center px-1 w-full" : "flex flex-col"
        }`}
        style={isCard ? { width: "var(--poster-w)" } : undefined}
      >
        <div
          className="text-sm font-semibold text-gray-800 leading-tight overflow-hidden"
          style={{ width: "100%" }}
        >
          <MarqueeText
            text={name}
            className="text-sm font-semibold text-gray-800 leading-tight"
            speed={25}
          />
        </div>
      </div>
    </div>
  );
};

export default ProgramItem;
