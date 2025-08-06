import React from "react";
import ImageComponent from "./image";

interface StickerItem {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
}

interface TextItem {
  id: string;
  x: number;
  y: number;
  text: string;
  fontSize?: number;
  fontWeight?: string;
}

interface StampItem {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
}

interface ProfileTicketProps {
  backgroundColor?: string;
  textColor?: string;
  className?: string;
  // 사용자 정보 props
  profileImageSrc?: string;
  username?: string;
  followers?: number;
  followees?: number;
  introduction?: string;
  stickers?: StickerItem[];
  texts?: TextItem[];
  stamps?: StampItem[];
  // 클릭 이벤트 핸들러
  onFollowingClick?: () => void;
  onFollowersClick?: () => void;
}

const ProfileTicket: React.FC<ProfileTicketProps> = ({
  backgroundColor = "#ff8c32",
  textColor = "#333333",
  className = "",
  profileImageSrc,
  username,
  followers = 0,
  followees = 0,
  introduction,
  stickers = [],
  texts = [],
  stamps = [],
  onFollowingClick,
  onFollowersClick,
}) => {
  return (
    <div className="relative">
      {/* 프로필 이미지 - SVG 외부에 배치 */}
      {profileImageSrc && (
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-10">
          <ImageComponent
            variant="userProfile"
            src={profileImageSrc}
            width={50}
            height={50}
            className="lg:w-[70px] lg:h-[70px] w-[50px] h-[50px]"
          />
        </div>
      )}

      <svg
        viewBox="0 0 200 400"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
        style={{ width: "clamp(200px, 30vw, 300px)", height: "auto" }}
        className={className}
      >
        {/* 위쪽 영역 */}
        <rect
          x="0"
          y="0"
          width="200"
          height="150"
          fill={backgroundColor}
          id="top"
        />

        {/* 사용자 정보 - SVG 내부에 직접 추가 */}
        {(profileImageSrc || username) && (
          <g id="user-info">
            {/* 사용자명 */}
            {username && (
              <text
                x="100"
                y="85"
                textAnchor="middle"
                fill={textColor}
                fontSize="12"
                fontWeight="600"
                className="select-none"
              >
                {username}
              </text>
            )}

            {/* 팔로우/팔로워 정보 */}
            {(followers > 0 || followees > 0) && (
              <g>
                <text
                  x="70"
                  y="105"
                  textAnchor="middle"
                  fill={textColor}
                  fontSize="10"
                  className="select-none cursor-pointer"
                  onClick={onFollowingClick}
                >
                  팔로잉 {followees}명
                </text>
                <text
                  x="130"
                  y="105"
                  textAnchor="middle"
                  fill={textColor}
                  fontSize="10"
                  className="select-none cursor-pointer"
                  onClick={onFollowersClick}
                >
                  팔로워 {followers}명
                </text>
              </g>
            )}

            {/* 상태 메시지 */}
            {introduction && (
              <text
                x="100"
                y="125"
                textAnchor="middle"
                fill={textColor}
                fontSize="9"
                className="select-none"
              >
                {introduction}
              </text>
            )}
          </g>
        )}

        {/* 아래쪽 영역 */}
        <rect
          x="0"
          y="150"
          width="200"
          height="250"
          fill={backgroundColor}
          id="bottom"
        />

        {/* 전체 외곽선 */}
        <rect
          x="0"
          y="0"
          width="200"
          height="400"
          fill="none"
          stroke="#232323"
          strokeWidth="2"
          rx="10"
          ry="10"
        />

        {/* 위/아래 반원 (모서리 장식) */}
        <circle cx="0" cy="0" r="20" fill="white" stroke="#232323" />
        <circle cx="200" cy="0" r="20" fill="white" stroke="#232323" />
        <circle cx="0" cy="400" r="20" fill="white" stroke="#232323" />
        <circle cx="200" cy="400" r="20" fill="white" stroke="#232323" />

        {/* 좌우 찢어진 부분 */}
        <circle
          cx="0"
          cy="150"
          r="10"
          fill="white"
          stroke="#232323"
          strokeWidth="1"
        />
        <circle
          cx="200"
          cy="150"
          r="10"
          fill="white"
          stroke="#232323"
          strokeWidth="1"
        />

        {/* 라운드 점선 */}
        <g id="dashed-line">
          <rect
            x="15.5"
            y="148"
            width="15"
            height="4"
            rx="2"
            ry="2"
            fill="white"
            stroke="#232323"
            strokeWidth="1"
          />
          <rect
            x="40.5"
            y="148"
            width="15"
            height="4"
            rx="2"
            ry="2"
            fill="white"
            stroke="#232323"
            strokeWidth="1"
          />
          <rect
            x="65.5"
            y="148"
            width="15"
            height="4"
            rx="2"
            ry="2"
            fill="white"
            stroke="#232323"
            strokeWidth="1"
          />
          <rect
            x="90.5"
            y="148"
            width="15"
            height="4"
            rx="2"
            ry="2"
            fill="white"
            stroke="#232323"
            strokeWidth="1"
          />
          <rect
            x="115.5"
            y="148"
            width="15"
            height="4"
            rx="2"
            ry="2"
            fill="white"
            stroke="#232323"
            strokeWidth="1"
          />
          <rect
            x="140.5"
            y="148"
            width="15"
            height="4"
            rx="2"
            ry="2"
            fill="white"
            stroke="#232323"
            strokeWidth="1"
          />
          <rect
            x="165.5"
            y="148"
            width="15"
            height="4"
            rx="2"
            ry="2"
            fill="white"
            stroke="#232323"
            strokeWidth="1"
          />
        </g>

        {/* 스티커들 - 아래 영역에만 렌더링 */}
        {stickers.map((sticker) => (
          <image
            key={sticker.id}
            x={Math.max(10, Math.min(sticker.x, 200 - sticker.width - 10))} // 티켓 프레임 내로 제한
            y={Math.max(160, Math.min(sticker.y, 400 - sticker.height - 10))} // 아래 영역으로 제한
            width={sticker.width}
            height={sticker.height}
            href={sticker.src}
            style={{ pointerEvents: "none" }}
          />
        ))}

        {/* 스탬프들 - 아래 영역에만 렌더링 */}
        {stamps.map((stamp) => {
          const centerX = Math.max(
            10 + stamp.width / 2,
            Math.min(stamp.x, 200 - stamp.width / 2 - 10)
          );
          const centerY = Math.max(
            160 + stamp.height / 2,
            Math.min(stamp.y, 400 - stamp.height / 2 - 10)
          );
          const rotation = stamp.rotation || 0;
          return (
            <g
              key={stamp.id}
              transform={`translate(${centerX}, ${centerY}) rotate(${rotation})`}
            >
              <image
                x={-stamp.width / 2}
                y={-stamp.height / 2}
                width={stamp.width}
                height={stamp.height}
                href="/test_stamp.png"
                style={{ pointerEvents: "none" }}
              />
            </g>
          );
        })}

        {/* 텍스트들 - 아래 영역에만 렌더링 */}
        {texts.map((textItem) => (
          <text
            key={textItem.id}
            x={Math.max(10, Math.min(textItem.x, 190))} // 티켓 프레임 내로 제한
            y={Math.max(170, Math.min(textItem.y, 390))} // 아래 영역으로 제한
            fill={textColor}
            fontSize={textItem.fontSize || 12}
            fontWeight={textItem.fontWeight || "normal"}
            style={{ pointerEvents: "none" }}
          >
            {textItem.text}
          </text>
        ))}
      </svg>
    </div>
  );
};

export default ProfileTicket;
