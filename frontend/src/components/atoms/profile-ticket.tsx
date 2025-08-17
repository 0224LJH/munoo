import React from "react";
import { SummaryUserInfo, UserInfo } from "@/types";
import { useFollowerStore, useFolloweeStore } from "@/stores/modalStore";

interface StampItem {
  id: string;
  width: number;
  height: number;
  rotation?: number;
}

interface ProfileTicketProps extends UserInfo {
  backgroundColor?: string;
  textColor?: string;
  className?: string;
  isEdit?: boolean;
  // 사용자 정보 props
  stamp?: StampItem;
}

const ProfileTicket: React.FC<ProfileTicketProps> = ({
  backgroundColor = "#f0f0f0",
  textColor = "#333333",
  className = "",
  profileImageUrl,
  handle,
  followerCount = 0,
  followingCount = 0,
  introduction,
  stamp,
  isEdit = false,
}) => {
  const { open: openFollower } = useFollowerStore();
  const { open: openFollowee } = useFolloweeStore();
  // 팔로잉 모달 열기
  const handleFollowModal = () => {
    openFollower(null as unknown as SummaryUserInfo);
  };

  // 팔로우 모달 열기
  const handleFolloweeModal = () => {
    openFollowee(null as unknown as SummaryUserInfo);
  };

  return (
    <div className="flex justify-center">
      <svg
        viewBox="0 0 200 400"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
        className={`
          max-w-full max-h-full w-auto h-auto
          min-h-[300px] min-w-[150px]
          lg:h-[400px] xl:h-[450px] 2xl:h-[500px]
          ${className}
        `}
        style={{
          aspectRatio: "1 / 2",
        }}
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
                fill={textColor}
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
                fill={textColor}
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
                fill={textColor}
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
        {stamp && (
          <g transform={`translate(100, 275) rotate(${stamp.rotation || 0})`}>
            <image
              x={-stamp.width / 2}
              y={-stamp.height / 2}
              width={stamp.width}
              height={stamp.height}
              href="/test_stamp.png"
              style={{ pointerEvents: "none" }}
            />
          </g>
        )}
      </svg>
    </div>
  );
};

export default ProfileTicket;
