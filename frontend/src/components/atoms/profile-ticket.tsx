import React from "react";
import { SummaryUserInfo, UserInfo } from "@/types";
import { useFollowerStore, useFolloweeStore } from "@/stores/modalStore";
import { SettingIcon, TicketIcon } from "../icons/icons";
import { useRouter } from "next/navigation";
import { useProfileTicketStore } from "@/stores/profileTicketStore";

interface StampItem {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  rotation?: number;
}

interface StickerItem {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  rotation?: number;
}

interface TextItem {
  id: string;
  x: number;
  y: number;
  text: string;
  fontSize?: number;
  fontWeight?: string;
  color?: string;
}

interface ProfileTicketProps extends UserInfo {
  backgroundColor?: string;
  textColor?: string;
  className?: string;
  isEdit?: boolean;
  // 아이콘 버튼 관련 props
  isOwnProfile?: boolean;
  onSettingsClick?: () => void;
  onFollowClick?: () => void;
  onUnfollowClick?: () => void;
  isFollowing?: boolean;
  showButtons?: boolean;
  // 티켓 꾸미기 관련 props
  stickers?: StickerItem[];
  texts?: TextItem[];
  stamps?: StampItem[];
}

const ProfileTicket: React.FC<ProfileTicketProps> = ({
  backgroundColor: propBackgroundColor = "#f0f0f0",
  textColor: propTextColor = "#333333",
  className = "",
  profileImageUrl,
  handle,
  followerCount = 0,
  followingCount = 0,
  introduction,
  stickers = [],
  texts = [],
  stamps = [],
  isEdit = false,
  isOwnProfile = false,
  onSettingsClick,
  onFollowClick,
  onUnfollowClick,
  isFollowing = false,
  showButtons = true,
}) => {
  const { open: openFollower } = useFollowerStore();
  const { open: openFollowee } = useFolloweeStore();
  const router = useRouter();
  
  // 스토어에서 색상 가져오기 (props보다 우선)
  const { backgroundColor: storeBackgroundColor, textColor: storeTextColor } = useProfileTicketStore();
  
  // 실제 사용할 색상 결정 (스토어 색상이 기본값과 다르면 스토어 색상 사용)
  const actualBackgroundColor = storeBackgroundColor !== "#f0f0f0" ? storeBackgroundColor : propBackgroundColor;
  const actualTextColor = storeTextColor !== "#333333" ? storeTextColor : propTextColor;

  // 팔로잉 모달 열기
  const handleFollowModal = () => {
    openFollower(null as unknown as SummaryUserInfo);
  };

  // 팔로우 모달 열기
  const handleFolloweeModal = () => {
    openFollowee(null as unknown as SummaryUserInfo);
  };

  // 티켓 클릭 시 티켓 꾸미기 페이지로 이동
  const handleTicketClick = () => {
    if (isOwnProfile) {
      router.push(`/profile/user/ticket`);
    }
  };

  return (
    <div className="w-full h-full flex justify-center items-center max-w-[50%] ">
      <svg
        viewBox="0 -40 200 440"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
        className={`
          ${className}
        `}
        style={{
          aspectRatio: "1 / 2.2",
          width: "100%",
          height: "100%",
        }}
      >
        {/* 아이콘 버튼 영역 */}
        {showButtons && (
          <g id="icon-buttons">
            {/* 설정 버튼 - 본인 프로필에서만 */}
            {isOwnProfile && !isEdit && (
              <>
                <g>
                  <circle
                    cx="180"
                    cy="-20"
                    r="12"
                    fill="white"
                    className="cursor-pointer"
                  />
                  <foreignObject
                    x="144"
                    y="-31"
                    width="20"
                    height="20"
                    className="cursor-pointer"
                    onClick={handleTicketClick}
                  >
                    <TicketIcon />
                  </foreignObject>
                </g>
                <g>
                  <circle
                    cx="180"
                    cy="-20"
                    r="12"
                    fill="white"
                    className="cursor-pointer"
                  />
                  <foreignObject
                    x="174"
                    y="-31"
                    width="20"
                    height="20"
                    className="cursor-pointer"
                    onClick={onSettingsClick}
                  >
                    <SettingIcon />
                  </foreignObject>
                </g>
              </>
            )}

            {/* 팔로우/언팔로우 버튼 - 다른 사용자 프로필에서만 */}
            {!isOwnProfile && !isEdit && (
              <g>
                <rect
                  x="140"
                  y="-35"
                  width="50"
                  height="20"
                  rx="10"
                  fill={isFollowing ? "#ff8c32" : "white"}
                  stroke={isFollowing ? "#ff8c32" : "#333333"}
                  className="cursor-pointer hover:opacity-80"
                  onClick={isFollowing ? onUnfollowClick : onFollowClick}
                />
                <text
                  x="165"
                  y="-22"
                  textAnchor="middle"
                  fill={isFollowing ? "white" : "#333333"}
                  fontSize="8"
                  className="cursor-pointer select-none"
                  onClick={isFollowing ? onUnfollowClick : onFollowClick}
                >
                  {isFollowing ? "팔로잉" : "팔로우"}
                </text>
              </g>
            )}
          </g>
        )}
        {/* 위쪽 영역 */}
        <rect
          x="0"
          y="0"
          width="200"
          height="150"
          fill={actualBackgroundColor}
          id="top"
        />
        이미지
        <image
          href={profileImageUrl || "/default_profile.png"}
          x="75"
          y="15"
          width="50"
          height="50"
          preserveAspectRatio="xMidYMid slice"
          clipPath="circle(50%)"
          onError={(e) => {
            const element = e.currentTarget as SVGImageElement;
            const currentHref = element.getAttribute("href");
            if (currentHref !== "/default_profile.png") {
              element.setAttribute("href", "/default_profile.png");
            }
          }}
        />
        {/* 사용자 정보 - SVG 내부에 직접 추가 */}
        {(profileImageUrl || handle) && (
          <g id="user-info">
            {/* 사용자명 */}
            {handle && (
              <text
                x="100"
                y="85"
                textAnchor="middle"
                fill={actualTextColor}
                fontSize="12"
                fontWeight="600"
                className="select-none"
              >
                {handle}
              </text>
            )}

            {/* 팔로우/팔로워 정보 */}
            <g>
              <text
                x="70"
                y="105"
                textAnchor="middle"
                fill={actualTextColor}
                fontSize="10"
                className={`select-none ${
                  !isEdit ? "cursor-pointer" : "cursor-default"
                }`}
                onClick={!isEdit ? handleFollowModal : undefined}
              >
                팔로잉 {followingCount}명
              </text>
              <text
                x="130"
                y="105"
                textAnchor="middle"
                fill={actualTextColor}
                fontSize="10"
                className={`select-none ${
                  !isEdit ? "cursor-pointer" : "cursor-default"
                }`}
                onClick={!isEdit ? handleFolloweeModal : undefined}
              >
                팔로워 {followerCount}명
              </text>
            </g>

            {/* 상태 메시지 */}
            {introduction && (
              <text
                x="100"
                y="125"
                textAnchor="middle"
                fill={actualTextColor}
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
          fill={actualBackgroundColor}
          id="bottom"
        />
        {/* 전체 외곽선 */}
        <rect
          x="0"
          y="0"
          width="200"
          height="400"
          fill="none"
          stroke="#333333"
          strokeWidth="1"
          rx="10"
          ry="10"
        />
        {/* 위/아래 반원 (모서리 장식) */}
        {/* <circle cx="0" cy="0" r="20" fill="white" stroke="#333333" />
        <circle cx="200" cy="0" r="20" fill="white" stroke="#333333" />
        <circle cx="0" cy="400" r="20" fill="white" stroke="#333333" />
        <circle cx="200" cy="400" r="20" fill="white" stroke="#333333" /> */}
        {/* 좌우 찢어진 부분 */}
        {/* <circle
          cx="0"
          cy="150"
          r="10"
          fill="white"
          stroke="#333333"
          strokeWidth="1"
        />
        <circle
          cx="200"
          cy="150"
          r="10"
          fill="white"
          stroke="#333333"
          strokeWidth="1"
        /> */}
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
            stroke="#333333"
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
            stroke="#333333"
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
            stroke="#333333"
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
            stroke="#333333"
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
            stroke="#333333"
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
            stroke="#333333"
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
            stroke="#333333"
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
            fill={actualTextColor}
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
