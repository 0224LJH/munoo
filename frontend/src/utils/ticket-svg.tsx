  import MarqueeText from "@/components/atoms/marquee-text";
import React from "react";

  interface TicketSVGProps {
  ticketType: "BART" | "TANFI" | "CAN" | "MENDO";
  isHorizontal: boolean;
  isFront: boolean;
  backgroundColor: string;
  textColor: string;
  backgroundImageUrl?: string;
  programName?: string;
  attendanceDate?: string;
  review?: string;
  onBarcodeClick?: () => void;
  className?: string;
  onFrontMediaLoaded?: () => void;
  videoContainerId?: string;
}

  export const ticketSVG = ({
  ticketType,
  isHorizontal,
  isFront,
  backgroundColor,
  textColor,
  backgroundImageUrl,
  programName,
  attendanceDate = "2025.07.28",
  review,
  onBarcodeClick,
  className = "",
  onFrontMediaLoaded,
  videoContainerId,
}: TicketSVGProps): React.JSX.Element => {
    const baseStyle = {
      width: "100%",
    };

    const viewBox = isHorizontal ? "0 0 400 200" : "0 0 200 400";
    const width = isHorizontal ? "400" : "200";
    const height = isHorizontal ? "200" : "400";
    const date = attendanceDate?.replace("00:00:00", "");

    
      // Helper: Render front media (image or video if animated)
  const renderFrontMedia = (mediaUrl?: string): React.JSX.Element | null => {
    if (!mediaUrl) return null;
    const isAnimated = mediaUrl.includes("animated_program");

    if (isAnimated && videoContainerId) {
      // 외부 비디오 컨테이너를 참조하는 방식 (재렌더링 방지)
      return (
        <foreignObject
          x="0"
          y="0"
          width={width}
          height={height}
          style={{ display: isFront ? "block" : "none" }}
        >
          <div
            id={videoContainerId}
            style={{ 
              width: "100%", 
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          />
        </foreignObject>
      );
    } else if (isAnimated) {
      // 폴백: 외부 컨테이너 ID가 없으면 기존 방식
      return (
        <foreignObject
          x="0"
          y="0"
          width={width}
          height={height}
          style={{ display: isFront ? "block" : "none" }}
        >
          <video
            src={mediaUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onLoadedData={onFrontMediaLoaded}
            onCanPlay={onFrontMediaLoaded}
            onCanPlayThrough={onFrontMediaLoaded}
            onError={onFrontMediaLoaded}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </foreignObject>
      );
    }

    return (
      <image
        href={mediaUrl}
        width={width}
        height={height}
        preserveAspectRatio="xMidYMid slice"
        style={{ pointerEvents: "none", display: isFront ? "block" : "none" }}
        onLoad={onFrontMediaLoaded}
        onError={onFrontMediaLoaded}
      />
    );
  };

    const renderBARTTicket = (): React.JSX.Element => (
      <svg
        viewBox={viewBox}
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
        style={baseStyle}
        className={className}
      >
        {/* 티켓 배경 */}
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          rx="5"
          ry="10"
          fill={backgroundColor}
        />

        {/* 앞면 미디어 표시 (animated는 video, 아니면 image) */}
        {renderFrontMedia(backgroundImageUrl)}

        {/* 내부 테두리 표시 */}
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          fill="none"
          stroke="#333333"
          strokeWidth="2"
          rx="5"
          ry="5"
        />

        {/* 구멍 렌더링 */}
        {renderHoles(isHorizontal, "BART")}

        {/* 뒷면 내용 렌더링 */}
        {!isFront &&
          renderBackContent(
            isHorizontal,
            programName,
            date,
            review,
            onBarcodeClick,
            textColor,
            backgroundColor
          )}
      </svg>
    );

    const renderTANFITicket = (): React.JSX.Element => (
      <svg
        viewBox={viewBox}
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
        style={baseStyle}
        className={className}
      >
        {/* 전체 외곽선 */}
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          fill={backgroundColor}
          stroke="black"
          strokeWidth="1"
          rx="5"
          ry="10"
        />

        {/* 뒷면 내용 렌더링 */}
        {!isFront &&
          renderBackContent(
            isHorizontal,
            programName,
            date,
            review,
            onBarcodeClick,
            textColor,
            backgroundColor
          )}

        {/* 앞면 미디어 표시 (animated는 video, 아니면 image) */}
        {renderFrontMedia(backgroundImageUrl)}

        {/* 내부 테두리 표시 */}
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          fill="none"
          stroke="#333333"
          strokeWidth="2"
          rx="5"
          ry="5"
        />

        {/* 좌우 찢어진 부분 */}
        {renderTornEdges(isHorizontal)}
      </svg>
    );

    const renderCANTicket = (): React.JSX.Element => (
      <svg
        viewBox={viewBox}
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
        style={baseStyle}
        className={className}
      >
        {/* 전체 외곽선 */}
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          fill={backgroundColor}
          stroke="black"
          strokeWidth="2"
          rx="5"
          ry="10"
        />

        {/* 뒷면 내용 렌더링 */}
        {!isFront &&
          renderBackContent(
            isHorizontal,
            programName,
            date,
            review,
            onBarcodeClick,
            textColor,
            backgroundColor
          )}

        {/* 앞면 미디어 표시 (animated는 video, 아니면 image) */}
        {renderFrontMedia(backgroundImageUrl)}

        {/* 내부 테두리 표시 */}
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          fill="none"
          stroke="#333333"
          strokeWidth="2"
          rx="5"
          ry="5"
        />

        {/* 위/아래 반원 (모서리 장식) */}
        {renderCornerCircles(isHorizontal)}
      </svg>
    );

    const renderMENDOTicket = (): React.JSX.Element => (
      <svg
        viewBox={viewBox}
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
        style={baseStyle}
        className={className}
      >
        {/* 전체 외곽선 */}
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          rx="5"
          ry="10"
          fill={backgroundColor}
          stroke="black"
          strokeWidth="1"
        />

        {/* 앞면 미디어 표시 (animated는 video, 아니면 image) */}
        {renderFrontMedia(backgroundImageUrl)}

        {/* 내부 테두리 표시 */}
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          fill="none"
          stroke="#333333"
          strokeWidth="2"
          rx="5"
          ry="5"
        />

        {/* 위/아래 중앙 구멍 */}
        {renderCenterHoles(isHorizontal)}

        {/* 뒷면 내용 렌더링 */}
        {!isFront &&
          renderBackContent(
            isHorizontal,
            programName,
            date,
            review,
            onBarcodeClick,
            textColor,
            backgroundColor
          )}
      </svg>
    );

    // 구멍 렌더링 함수
    const renderHoles = (
      isHorizontal: boolean,
      type: string
    ): React.JSX.Element | null => {
      if (type === "BART") {
        if (isHorizontal) {
          return (
            <>
              {/* 위쪽 구멍들 */}
              {[20, 60, 100, 140, 180].map((y, index) => (
                <circle
                  key={`top-${index}`}
                  cx="0"
                  cy={y}
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
              ))}
              {/* 아래쪽 구멍들 */}
              {[20, 60, 100, 140, 180].map((y, index) => (
                <circle
                  key={`bottom-${index}`}
                  cx="400"
                  cy={y}
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
              ))}
            </>
          );
        } else {
          return (
            <>
              {/* 왼쪽 구멍들 */}
              {[20, 60, 100, 140, 180].map((x, index) => (
                <circle
                  key={`left-${index}`}
                  cx={x}
                  cy="0"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
              ))}
              {/* 오른쪽 구멍들 */}
              {[20, 60, 100, 140, 180].map((x, index) => (
                <circle
                  key={`right-${index}`}
                  cx={x}
                  cy="400"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
              ))}
            </>
          );
        }
      }
      return null;
    };

    // 찢어진 모서리 렌더링
    const renderTornEdges = (isHorizontal: boolean): React.JSX.Element => {
      if (isHorizontal) {
        return (
          <>
            <circle
              cx="310"
              cy="0"
              r="15"
              fill="white"
              stroke="black"
              strokeWidth="1"
            />
            <circle
              cx="310"
              cy="200"
              r="15"
              fill="white"
              stroke="black"
              strokeWidth="1"
            />
          </>
        );
      } else {
        return (
          <>
            <circle
              cx="0"
              cy="310"
              r="15"
              fill="white"
              stroke="black"
              strokeWidth="1"
            />
            <circle
              cx="200"
              cy="310"
              r="15"
              fill="white"
              stroke="black"
              strokeWidth="1"
            />
          </>
        );
      }
    };

    // 모서리 원 렌더링
    const renderCornerCircles = (isHorizontal: boolean): React.JSX.Element => {
      if (isHorizontal) {
        return (
          <>
            <circle cx="0" cy="0" r="20" fill="white" stroke="black" />
            <circle cx="400" cy="0" r="20" fill="white" stroke="black" />
            <circle cx="0" cy="200" r="20" fill="white" stroke="black" />
            <circle cx="400" cy="200" r="20" fill="white" stroke="black" />
          </>
        );
      } else {
        return (
          <>
            <circle cx="0" cy="0" r="20" fill="white" stroke="black" />
            <circle cx="200" cy="0" r="20" fill="white" stroke="black" />
            <circle cx="0" cy="400" r="20" fill="white" stroke="black" />
            <circle cx="200" cy="400" r="20" fill="white" stroke="black" />
          </>
        );
      }
    };

    // 중앙 구멍 렌더링
    const renderCenterHoles = (isHorizontal: boolean): React.JSX.Element => {
      if (isHorizontal) {
        return (
          <>
            <circle cx="200" cy="0" r="15" fill="white" stroke="black" />
            <circle cx="200" cy="200" r="15" fill="white" stroke="black" />
          </>
        );
      } else {
        return (
          <>
            <circle cx="100" cy="0" r="15" fill="white" stroke="black" />
            <circle cx="100" cy="400" r="15" fill="white" stroke="black" />
          </>
        );
      }
    };

    // 텍스트를 여러 줄로 나누는 헬퍼 함수 (글자 단위로 딱딱 끊기)
    const wrapText = (
      text: string,
      maxWidth: number,
      fontSize: number,
      maxLines: number = 9
    ): string[] => {
      if (!text) return [];

      const avgCharWidth = fontSize * 0.6; // 한글 기준 대략적인 문자 너비
      const maxCharsPerLine = Math.floor(maxWidth / avgCharWidth);

      // 글자 단위로 분할
      const chars = text.split("");
      const lines: string[] = [];
      let currentLine = "";

      for (const char of chars) {
        // 현재 줄이 최대 글자 수에 도달하면 줄바꿈
        if (currentLine.length >= maxCharsPerLine) {
          lines.push(currentLine);
          currentLine = char;
          
          // 최대 줄 수 제한
          if (lines.length >= maxLines) {
            // 마지막 줄이면 "..." 추가
            if (currentLine) {
              const lastLine = currentLine.length > maxCharsPerLine - 3 
                ? currentLine.substring(0, maxCharsPerLine - 3) + "..."
                : currentLine + "...";
              lines.push(lastLine);
            }
            break;
          }
        } else {
          currentLine += char;
        }
      }

      // 마지막 줄 추가 (최대 줄 수 내에서)
      if (currentLine && lines.length < maxLines) {
        lines.push(currentLine);
      }

      return lines;
    };



    // 뒷면 내용 렌더링
    const renderBackContent = (
      isHorizontal: boolean,
      programName?: string,
      attendanceDate?: string,
      review?: string,
      onBarcodeClick?: () => void,
      textColor?: string,
      backgroundColor?: string
    ): React.JSX.Element => {
      const strokeColor = textColor || "#333333";

      if (!isHorizontal) {
        // 후기 텍스트를 여러 줄로 나누기 (구획 높이에 맞춤)
        const reviewLines = wrapText(review || "", 100, 9, 8); // 120px 너비, 9px 폰트, 최대 6줄 (구획 높이 제한)
        
        return (
          <>
            {/* 내부 구획 박스 */}
            <rect
              x="10"
              y="20"
              width="180"
              height="290"
              fill={backgroundColor}
              stroke={strokeColor}
              strokeWidth="1"
            />

            {/* 구획 나누는 수평선 */}
            {[20, 90, 140, 310].map((y, index) => (
              <line
                key={`line-${index}`}
                x1="10"
                y1={y}
                x2="190"
                y2={y}
                stroke={strokeColor}
                strokeWidth="1"
              />
            ))}

            {/* 공연명: MarqueeText로 표시 (구획선 내부에 제한) */}
            <foreignObject
              x="15"
              y="25"
              width="170"
              height="60"
              style={{ overflow: 'visible' }}
            >
              <div
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  padding: '5px',
                  overflow: 'hidden',
                  position: 'relative',
                  color: strokeColor, 
                  fontSize: '16px',
                  fontWeight: '600',
                  textAlign: 'center'
                }}
              >
                <div style={{ 
                  width: '100%', 
                  textAlign: 'center',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <div style={{ width: '100%' }}>
                    <MarqueeText
                      text={programName || ""}
                      isActive={true}
                      speed={50}
                    />
                    <style jsx>{`
                      div :global(.truncate) {
                        text-align: center !important;
                        width: 100%;
                      }
                    `}</style>
                  </div>
                </div>
              </div>
            </foreignObject>

            {/* 텍스트: 날짜 */}
            <text x="23" y="120" fontSize="12" fontWeight="bold" fill={strokeColor}>
              날짜
            </text>
            <text x="90" y="120" fontSize="11" fill={strokeColor}>
              {attendanceDate}
            </text>

            {/* 텍스트: 후기 */}
            <text x="23" y="160" fontSize="12" fontWeight="bold" fill={strokeColor}> 
              후기
            </text>
            {/* 후기를 여러 줄로 표시 (구획 이내로 제한) */}
            {reviewLines.map((line, index) => (
              <text
                key={`review-${index}`}
                x="25"
                y={180 + index * 14}
                fontSize="9"
                fill={strokeColor}
              >
                {line}
              </text>
            ))}

            {/* 바코드 이미지 */}
            <image
              href="/barcode.png"
              x="20"
              y="320"
              width="160"
              height="60"
              onClick={onBarcodeClick}
              style={{ cursor: onBarcodeClick ? "pointer" : "default" }}
            />
          </>
        );
      } else {
        // 가로 티켓용 후기 텍스트 줄바꿈 (구획 높이에 맞춤)
        const reviewLines = wrapText(review || "", 110, 9, 3); // 110px 너비, 9px 폰트, 최대 3줄

        return (
          <>
            {/* 내부 구획 박스 */}
            <rect
              x="20"
              y="10"
              width="290"
              height="180"
              fill={backgroundColor}
              stroke={strokeColor}
              strokeWidth="1"
            />

            {/* 세로 구획 나누기 */}
            <line
              x1="20"
              y1="10"
              x2="20"
              y2="190"
              stroke={strokeColor}
              strokeWidth="1"
            />
            <line
              x1="40"
              y1="100"
              x2="120"
              y2="100"
              stroke={strokeColor}
              strokeWidth="1"
            />
            <line
              x1="140"
              y1="10"
              x2="140"
              y2="190"
              stroke={strokeColor}
              strokeWidth="1"
            />

            {/* 공연명: MarqueeText로 표시 (구획선 내부에 제한) */}
            <foreignObject
              x="25"
              y="40"
              width="110"
              height="55"
              style={{ overflow: 'visible' }}
            >
              <div
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  padding: '3px',
                  overflow: 'hidden',
                  position: 'relative',
                  color: strokeColor, 
                  fontSize: '14px',
                  fontWeight: 'bold',
                  textAlign: 'center'
                }}
              >
                <div style={{ 
                  width: '100%', 
                  textAlign: 'center',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <div style={{ width: '100%' }}>
                    <MarqueeText
                      text={programName || ""}
                      isActive={true}
                      speed={40}
                    />
                    <style jsx>{`
                      div :global(.truncate) {
                        text-align: center !important;
                        width: 100%;
                      }
                    `}</style>
                  </div>
                </div>
              </div>
            </foreignObject>

            {/* 텍스트: 날짜 */}
            <text x="35" y="160" fontSize="8" fill={strokeColor}>
              날짜
            </text>
            <text x="70" y="160" fontSize="10" fill={strokeColor}>
              {attendanceDate}
            </text>

            {/* 텍스트: 후기 */}
            <text x="150" y="50" fontSize="8" fill={strokeColor}>
              후기
            </text>
            {/* 후기를 여러 줄로 표시 (구획 이내로 제한) */}
            {reviewLines.map((line, index) => (
              <text
                key={`review-${index}`}
                x="150"
                y={75 + index * 12}
                textAnchor="start"
                dominantBaseline="middle"
                fontSize="9"
                fill={strokeColor}
              >
                {line}
              </text>
            ))}

            {/* 바코드 이미지 (90도 회전) */}
            <image
              href="/barcode.png"
              x="270"
              y="60"
              width="160"
              height="60"
              transform="rotate(90 350 100)"
              onClick={onBarcodeClick}
              style={{ cursor: onBarcodeClick ? "pointer" : "default" }}
            />
          </>
        );
      }
    };

    // 티켓 타입에 따른 렌더링
    switch (ticketType) {
      case "BART":
        return renderBARTTicket();
      case "TANFI":
        return renderTANFITicket();
      case "CAN":
        return renderCANTicket();
      case "MENDO":
        return renderMENDOTicket();
      default:
        return <div>Invalid ticket type</div>;
    }
  };
