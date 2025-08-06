import React from "react";

interface TicketProps {
  isHorizontal?: boolean;
  type: "BART" | "TANFEE" | "CAN" | "MENDO";
  imageSrc?: string; // only for front side
  isFront: boolean;
  className?: string;
  style?: React.CSSProperties; // 스타일 prop 추가
  ticketColorBg?: string; // 티켓 배경색
  isWhite?: boolean; // 구분선과 텍스트 색상 (true: #FDFBF6, false: #333333)
  backText?: {
    title?: string;
    cast?: string;
    date?: string;
    review?: string;
  };
  onBarcodeClick?: () => void; // 바코드 클릭 이벤트
}

const Ticket: React.FC<TicketProps> = ({
  isHorizontal = false,
  type,
  imageSrc,
  isFront,
  className = "",
  style = {},
  ticketColorBg = "#ff8c32",
  isWhite = false,
  backText = {
    title: "부산락페스티벌",
    cast: "실리카겔",
    date: "2025.07.28",
    review: "와 개쩔었어요",
  },
  onBarcodeClick,
}) => {
  // 티켓 타입별 SVG 렌더링
  const renderTicketFrame = () => {
    const baseStyle = {
      width: "100%",
    };

    switch (type) {
      case "BART":
        return (
          <svg
            viewBox={isHorizontal ? "0 0 400 200" : "0 0 200 400"}
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid meet"
            style={baseStyle}
            className={className}
          >
            {/* 티켓 배경 */}
            <rect
              x="0"
              y="0"
              width={isHorizontal ? "400" : "200"}
              height={isHorizontal ? "200" : "400"}
              rx="5"
              ry="10"
              fill={ticketColorBg}
            />
            {/* 앞면일 때만 이미지 표시 */}
            {isFront && imageSrc && (
              <image
                href={imageSrc}
                width={isHorizontal ? "400" : "200"}
                height={isHorizontal ? "200" : "400"}
                preserveAspectRatio="xMidYMid slice"
                style={{ pointerEvents: "none" }}
              />
            )}

            {/* 내부 테두리 표시 (앞면과 뒷면 모두) */}
            <rect
              x="0"
              y="0"
              width={isHorizontal ? "400" : "200"}
              height={isHorizontal ? "200" : "400"}
              fill="none" 
              stroke={isWhite ? "#FDFBF6" : "#333333"}
              strokeWidth="2"
              rx="5"
              ry="5"
            />

            {/* 위쪽 구멍 (절취형) */}
            {isHorizontal ? (
              <>
                <circle
                  cx="0"
                  cy="20"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="0"
                  cy="60"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="0"
                  cy="100"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="0"
                  cy="140"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="0"
                  cy="180"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
              </>
            ) : (
              <>
                <circle
                  cx="20"
                  cy="0"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="60"
                  cy="0"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="100"
                  cy="0"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="140"
                  cy="0"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="180"
                  cy="0"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
              </>
            )}
            {/* 아래쪽 구멍 (절취형) */}
            {isHorizontal ? (
              <>
                <circle
                  cx="400"
                  cy="20"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="400"
                  cy="60"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="400"
                  cy="100"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="400"
                  cy="140"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="400"
                  cy="180"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
              </>
            ) : (
              <>
                <circle
                  cx="20"
                  cy="400"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="60"
                  cy="400"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="100"
                  cy="400"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="140"
                  cy="400"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
                <circle
                  cx="180"
                  cy="400"
                  r="10"
                  fill="white"
                  stroke="black"
                  strokeWidth="1"
                />
              </>
            )}

            {/* 뒷면일 때 구획 그리기 (구멍보다 먼저) */}
            {!isFront && !isHorizontal && (
              <>
                {/* 내부 구획 박스 */}
                <rect
                  x="10"
                  y="20"
                  width="180"
                  height="290"
                  fill={ticketColorBg}
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 구획 나누는 수평선 */}
                <line
                  x1="10"
                  y1="20"
                  x2="190"
                  y2="20"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="10"
                  y1="90"
                  x2="190"
                  y2="90"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="10"
                  y1="170"
                  x2="190"
                  y2="170"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="10"
                  y1="310"
                  x2="190"
                  y2="310"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 텍스트: 공연명 (맨 위) */}
                <text
                  x="100"
                  y="55"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="16"
                  fontWeight="600"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText?.title || "부산락페스티벌"}
                </text>

                {/* 텍스트: 캐스트 */}
                <text
                  x="20"
                  y="120"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  캐스트
                </text>
                <text
                  x="100"
                  y="120"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.cast}
                </text>

                {/* 텍스트: 날짜 */}
                <text
                  x="20"
                  y="150"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  날짜
                </text>
                <text
                  x="100"
                  y="150"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.date}
                </text>

                {/* 텍스트: 후기 */}
                <text
                  x="20"
                  y="190"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  후기
                </text>
                <text
                  x="20"
                  y="210"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.review}
                </text>

                {/* 바코드 이미지 (구획 바깥 아래 영역) */}
                <image
                  href="/barcode.png"
                  x="20"
                  y="320"
                  width="160"
                  height="60"
                  style={{ cursor: "pointer" }}
                  onClick={onBarcodeClick}
                />
              </>
            )}

            {/* 뒷면일 때 가로 버전 구획 그리기 (구멍보다 먼저) */}
            {!isFront && isHorizontal && (
              <>
                {/* 내부 구획 박스 */}
                <rect
                  x="20"
                  y="10"
                  width="290"
                  height="180"
                  fill={ticketColorBg}
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 세로 구획 나누기 */}
                <line
                  x1="20"
                  y1="10"
                  x2="20"
                  y2="190"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="40"
                  y1="100"
                  x2="120"
                  y2="100"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="140"
                  y1="10"
                  x2="140"
                  y2="190"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 텍스트: 공연명 */}
                <text
                  x="35"
                  y="70"
                  fontSize="14"
                  fontWeight="bold"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.title}
                </text>

                {/* 텍스트: 캐스트 */}
                <text
                  x="35"
                  y="140"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  캐스트
                </text>
                <text
                  x="70"
                  y="140"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.cast}
                </text>

                <text
                  x="35"
                  y="160"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  날짜
                </text>
                <text
                  x="70"
                  y="160"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.date}
                </text>

                {/* 텍스트: 후기 (중앙 영역) */}
                <text
                  x="150"
                  y="50"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  후기
                </text>
                <text
                  x="150"
                  y="80"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.review}
                </text>

                {/* 바코드 이미지 (오른쪽 영역, 90도 회전) */}
                <image
                  href="/barcode.png"
                  x="270"
                  y="60"
                  width="160"
                  height="60"
                  transform="rotate(90 350 100)"
                  style={{ cursor: "pointer" }}
                  onClick={onBarcodeClick}
                />
              </>
            )}
          </svg>
        );

      case "TANFEE":
        return (
          <svg
            viewBox={isHorizontal ? "0 0 400 200" : "0 0 200 400"}
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid meet"
            style={baseStyle}
            className={className}
          >
            {/* 전체 외곽선 */}
            <rect
              x="0"
              y="0"
              width={isHorizontal ? "400" : "200"}
              height={isHorizontal ? "200" : "400"}
              fill={ticketColorBg}
              stroke="black"
              strokeWidth="1"
              rx="5"
              ry="10"
            />

            {/* 뒷면일 때 구획 그리기 (구멍보다 먼저) */}
            {!isFront && !isHorizontal && (
              <>
                {/* 내부 구획 박스 */}
                <rect
                  x="10"
                  y="20"
                  width="180"
                  height="290"
                  fill={ticketColorBg}
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 구획 나누는 수평선 */}
                <line
                  x1="10"
                  y1="20"
                  x2="190"
                  y2="20"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="10"
                  y1="90"
                  x2="190"
                  y2="90"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="10"
                  y1="170"
                  x2="190"
                  y2="170"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="10"
                  y1="310"
                  x2="190"
                  y2="310"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 텍스트: 공연명 (맨 위) */}
                <text
                  x="100"
                  y="55"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="16"
                  fontWeight="600"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText?.title || "부산락페스티벌"}
                </text>

                {/* 텍스트: 캐스트 */}
                <text
                  x="20"
                  y="120"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  캐스트
                </text>
                <text
                  x="100"
                  y="120"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText?.cast}
                </text>

                {/* 텍스트: 날짜 */}
                <text
                  x="20"
                  y="150"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  날짜
                </text>
                <text
                  x="100"
                  y="150"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText?.date}
                </text>

                {/* 텍스트: 후기 */}
                <text
                  x="20"
                  y="190"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  후기
                </text>
                <text
                  x="20"
                  y="210"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText?.review}
                </text>

                {/* 바코드 이미지 (구획 바깥 아래 영역) */}
                <image
                  href="/barcode.png"
                  x="20"
                  y="320"
                  width="160"
                  height="60"
                  style={{ cursor: "pointer" }}
                  onClick={onBarcodeClick}
                />
              </>
            )}

            {/* 뒷면일 때 가로 버전 구획 그리기 (구멍보다 먼저) */}
            {!isFront && isHorizontal && (
              <>
                {/* 내부 구획 박스 */}
                <rect
                  x="20"
                  y="10"
                  width="290"
                  height="180"
                  fill={ticketColorBg}
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 세로 구획 나누기 */}
                <line
                  x1="20"
                  y1="10"
                  x2="20"
                  y2="190"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="40"
                  y1="100"
                  x2="120"
                  y2="100"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="140"
                  y1="10"
                  x2="140"
                  y2="190"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 텍스트: 공연명 */}
                <text
                  x="35"
                  y="70"
                  fontSize="14"
                  fontWeight="bold"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.title}
                </text>

                {/* 텍스트: 캐스트 */}
                <text
                  x="35"
                  y="140"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  캐스트
                </text>
                <text
                  x="70"
                  y="140"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.cast}
                </text>

                <text
                  x="35"
                  y="160"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  날짜
                </text>
                <text
                  x="70"
                  y="160"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.date}
                </text>

                {/* 텍스트: 후기 (중앙 영역) */}
                <text
                  x="150"
                  y="50"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  후기
                </text>
                <text
                  x="150"
                  y="80"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.review}
                </text>

                {/* 바코드 이미지 (오른쪽 영역, 90도 회전) */}
                <image
                  href="/barcode.png"
                  x="270"
                  y="60"
                  width="160"
                  height="60"
                  transform="rotate(90 350 100)"
                  style={{ cursor: "pointer" }}
                  onClick={onBarcodeClick}
                />
              </>
            )}

            {/* 앞면일 때만 이미지 표시 */}
            {isFront && imageSrc && (
              <image
                href={imageSrc}
                width={isHorizontal ? "400" : "200"}
                height={isHorizontal ? "200" : "400"}
                preserveAspectRatio="xMidYMid slice"
                style={{ pointerEvents: "none" }}
              />
            )}

            {/* 내부 테두리 표시 (앞면과 뒷면 모두) */}
            <rect
              x="0"
              y="0"
              width={isHorizontal ? "400" : "200"}
              height={isHorizontal ? "200" : "400"}
              fill="none"
              stroke={isWhite ? "#FDFBF6" : "#333333"}
              strokeWidth="2"
              rx="5"
              ry="5"
            />

            {/* 좌우 찢어진 부분 */}
            {isHorizontal ? (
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
            ) : (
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
            )}
          </svg>
        );

      case "CAN":
        return (
          <svg
            viewBox={isHorizontal ? "0 0 400 200" : "0 0 200 400"}
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid meet"
            style={baseStyle}
            className={className}
          >
            {/* 전체 외곽선 */}
            <rect
              x="0"
              y="0"
              width={isHorizontal ? "400" : "200"}
              height={isHorizontal ? "200" : "400"}
              fill={ticketColorBg}
              stroke="black"
              strokeWidth="2"
              rx="5"
              ry="10"
            />

            {/* 뒷면일 때 구획 그리기 (구멍보다 먼저) */}
            {!isFront && !isHorizontal && (
              <>
                {/* 내부 구획 박스 */}
                <rect
                  x="10"
                  y="20"
                  width="180"
                  height="290"
                  fill={ticketColorBg}
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 구획 나누는 수평선 */}
                <line
                  x1="10"
                  y1="20"
                  x2="190"
                  y2="20"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="10"
                  y1="90"
                  x2="190"
                  y2="90"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="10"
                  y1="170"
                  x2="190"
                  y2="170"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="10"
                  y1="310"
                  x2="190"
                  y2="310"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 텍스트: 공연명 (맨 위) */}
                <text
                  x="100"
                  y="55"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="16"
                  fontWeight="600"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText?.title}
                </text>

                {/* 텍스트: 캐스트 */}
                <text
                  x="20"
                  y="120"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  캐스트
                </text>
                <text
                  x="100"
                  y="120"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText?.cast}
                </text>

                {/* 텍스트: 날짜 */}
                <text
                  x="20"
                  y="150"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  날짜
                </text>
                <text
                  x="100"
                  y="150"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText?.date}
                </text>

                {/* 텍스트: 후기 */}
                <text
                  x="20"
                  y="190"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  후기
                </text>
                <text
                  x="20"
                  y="210"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText?.review}
                </text>

                {/* 바코드 이미지 (구획 바깥 아래 영역) */}
                <image
                  href="/barcode.png"
                  x="20"
                  y="320"
                  width="160"
                  height="60"
                  style={{ cursor: "pointer" }}
                  onClick={onBarcodeClick}
                />
              </>
            )}

            {/* 뒷면일 때 가로 버전 구획 그리기 (구멍보다 먼저) */}
            {!isFront && isHorizontal && (
              <>
                {/* 내부 구획 박스 */}
                <rect
                  x="20"
                  y="10"
                  width="290"
                  height="180"
                  fill={ticketColorBg}
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 세로 구획 나누기 */}
                <line
                  x1="20"
                  y1="10"
                  x2="20"
                  y2="190"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="40"
                  y1="100"
                  x2="120"
                  y2="100"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="140"
                  y1="10"
                  x2="140"
                  y2="190"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 텍스트: 공연명 */}
                <text
                  x="35"
                  y="70"
                  fontSize="14"
                  fontWeight="bold"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.title}
                </text>

                {/* 텍스트: 캐스트 */}
                <text
                  x="35"
                  y="140"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  캐스트
                </text>
                <text
                  x="70"
                  y="140"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.cast}
                </text>

                <text
                  x="35"
                  y="160"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  날짜
                </text>
                <text
                  x="70"
                  y="160"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.date}
                </text>

                {/* 텍스트: 후기 (중앙 영역) */}
                <text
                  x="150"
                  y="50"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  후기
                </text>
                <text
                  x="150"
                  y="80"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.review}
                </text>

                {/* 바코드 이미지 (오른쪽 영역, 90도 회전) */}
                <image
                  href="/barcode.png"
                  x="270"
                  y="60"
                  width="160"
                  height="60"
                  transform="rotate(90 350 100)"
                  style={{ cursor: "pointer" }}
                  onClick={onBarcodeClick}
                />
              </>
            )}

            {/* 앞면일 때만 이미지 표시 */}
            {isFront && imageSrc && (
              <image
                href={imageSrc}
                width={isHorizontal ? "400" : "200"}
                height={isHorizontal ? "200" : "400"}
                preserveAspectRatio="xMidYMid slice"
                style={{ pointerEvents: "none" }}
              />
            )}

            {/* 내부 테두리 표시 (앞면과 뒷면 모두) */}
            <rect
              x="0"
              y="0"
              width={isHorizontal ? "400" : "200"}
              height={isHorizontal ? "200" : "400"}
              fill="none"
              stroke={isWhite ? "#FDFBF6" : "#333333"}
              strokeWidth="2"
              rx="5"
              ry="5"
            />

            {/* 위/아래 반원 (모서리 장식) */}
            {isHorizontal ? (
              <>
                <circle cx="0" cy="0" r="20" fill="white" stroke="black" />
                <circle cx="400" cy="0" r="20" fill="white" stroke="black" />
                <circle cx="0" cy="200" r="20" fill="white" stroke="black" />
                <circle cx="400" cy="200" r="20" fill="white" stroke="black" />
              </>
            ) : (
              <>
                <circle cx="0" cy="0" r="20" fill="white" stroke="black" />
                <circle cx="200" cy="0" r="20" fill="white" stroke="black" />
                <circle cx="0" cy="400" r="20" fill="white" stroke="black" />
                <circle cx="200" cy="400" r="20" fill="white" stroke="black" />
              </>
            )}
          </svg>
        );

      case "MENDO":
        return (
          <svg
            viewBox={isHorizontal ? "0 0 400 200" : "0 0 200 400"}
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid meet"
            style={baseStyle}
            className={className}
          >
            {/* 전체 외곽선 */}
            <rect
              x="0"
              y="0"
              width={isHorizontal ? "400" : "200"}
              height={isHorizontal ? "200" : "400"}
              rx="5"
              ry="10"
              fill={ticketColorBg}
              stroke="black"
              strokeWidth="1"
            />
            {/* 앞면일 때만 이미지 표시 */}
            {isFront && imageSrc && (
              <image
                href={imageSrc}
                width={isHorizontal ? "400" : "200"}
                height={isHorizontal ? "200" : "400"}
                preserveAspectRatio="xMidYMid slice"
                style={{ pointerEvents: "none" }}
              />
            )}

            {/* 내부 테두리 표시 (앞면과 뒷면 모두) */}
            <rect
              x="0"
              y="0"
              width={isHorizontal ? "400" : "200"}
              height={isHorizontal ? "200" : "400"}
              fill="none"
              stroke={isWhite ? "#FDFBF6" : "#333333"}
              strokeWidth="2"
              rx="5"
              ry="5"
            />
            {/* 위/아래 중앙 구멍 */}
            {isHorizontal ? (
              <>
                <circle cx="200" cy="0" r="15" fill="white" stroke="black" />
                <circle cx="200" cy="200" r="15" fill="white" stroke="black" />
              </>
            ) : (
              <>
                <circle cx="100" cy="0" r="15" fill="white" stroke="black" />
                <circle cx="100" cy="400" r="15" fill="white" stroke="black" />
              </>
            )}

            {/* 뒷면일 때 구획 그리기 (구멍보다 먼저) */}
            {!isFront && !isHorizontal && (
              <>
                {/* 내부 구획 박스 */}
                <rect
                  x="10"
                  y="20"
                  width="180"
                  height="290"
                  fill={ticketColorBg}
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 구획 나누는 수평선 */}
                <line
                  x1="10"
                  y1="20"
                  x2="190"
                  y2="20"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="10"
                  y1="90"
                  x2="190"
                  y2="90"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="10"
                  y1="170"
                  x2="190"
                  y2="170"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="10"
                  y1="310"
                  x2="190"
                  y2="310"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 텍스트: 공연명 (맨 위) */}
                <text
                  x="100"
                  y="55"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="16"
                  fontWeight="600"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText?.title || "부산락페스티벌"}
                </text>

                {/* 텍스트: 캐스트 */}
                <text
                  x="20"
                  y="120"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  캐스트
                </text>
                <text
                  x="100"
                  y="120"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText?.cast}
                </text>

                {/* 텍스트: 날짜 */}
                <text
                  x="20"
                  y="150"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  날짜
                </text>
                <text
                  x="100"
                  y="150"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText?.date}
                </text>

                {/* 텍스트: 후기 */}
                <text
                  x="20"
                  y="190"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  후기
                </text>
                <text
                  x="20"
                  y="210"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText?.review}
                </text>

                {/* 바코드 이미지 (구획 바깥 아래 영역) */}
                <image
                  href="/barcode.png"
                  x="20"
                  y="320"
                  width="160"
                  height="60"
                  style={{ cursor: "pointer" }}
                  onClick={onBarcodeClick}
                />
              </>
            )}

            {/* 뒷면일 때 가로 버전 구획 그리기 (구멍보다 먼저) */}
            {!isFront && isHorizontal && (
              <>
                {/* 내부 구획 박스 */}
                <rect
                  x="20"
                  y="10"
                  width="290"
                  height="180"
                  fill={ticketColorBg}
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 세로 구획 나누기 */}
                <line
                  x1="20"
                  y1="10"
                  x2="20"
                  y2="190"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="40"
                  y1="100"
                  x2="120"
                  y2="100"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />
                <line
                  x1="140"
                  y1="10"
                  x2="140"
                  y2="190"
                  stroke={isWhite ? "#FDFBF6" : "#333333"}
                  strokeWidth="1"
                />

                {/* 텍스트: 공연명 */}
                <text
                  x="35"
                  y="70"
                  fontSize="14"
                  fontWeight="bold"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.title}
                </text>

                {/* 텍스트: 캐스트 */}
                <text
                  x="35"
                  y="140"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  캐스트
                </text>
                <text
                  x="70"
                  y="140"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.cast}
                </text>

                <text
                  x="35"
                  y="160"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  날짜
                </text>
                <text
                  x="70"
                  y="160"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.date}
                </text>

                {/* 텍스트: 후기 (중앙 영역) */}
                <text
                  x="150"
                  y="50"
                  fontSize="8"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  후기
                </text>
                <text
                  x="150"
                  y="80"
                  fontSize="10"
                  fill={isWhite ? "#FDFBF6" : "#333333"}
                >
                  {backText.review}
                </text>

                {/* 바코드 이미지 (오른쪽 영역, 90도 회전) */}
                <image
                  href="/barcode.png"
                  x="270"
                  y="60"
                  width="160"
                  height="60"
                  transform="rotate(90 350 100)"
                  style={{ cursor: "pointer" }}
                  onClick={onBarcodeClick}
                />
              </>
            )}
          </svg>
        );

      default:
        return null;
    }
  };

  return (
    <div className={className} style={{ border: 'none', outline: 'none', ...style }}>{renderTicketFrame()}</div>
  );
};

export default Ticket;
