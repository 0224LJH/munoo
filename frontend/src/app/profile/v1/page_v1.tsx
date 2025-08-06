"use client";

import { useState } from "react";
import ProfileTicket from "@/components/atoms/profile-ticket";
import StatusSection from "@/components/profile/status-section";
import StatusTabInbox from "@/components/profile/status-tab-inbox";
import TicketBookSection from "@/components/profile/ticket-book-section";

type OptionType = "notification" | "participation" | "moment";

export default function Profile() {
  const [activeOption, setActiveOption] = useState<OptionType>("notification");

  // 이벤트 핸들러들을 최상위에서 정의
  const handleNotificationClick = () => {
    console.log("알림 클릭 - 페이지 레벨에서 처리");
    setActiveOption("notification");
  };

  const handleParticipationClick = () => {
    console.log("참여 클릭 - 페이지 레벨에서 처리");
    setActiveOption("participation");
  };

  const handleMomentClick = () => {
    console.log("모먼트 클릭 - 페이지 레벨에서 처리");
    setActiveOption("moment");
  };

  return (
    <>
        {/* 모바일: 세로 레이아웃 */}
        <div className="lg:hidden flex flex-col">
          {/* ProfileTicket - 모바일에서 상단에 */}
          <div className="m-4 flex justify-center">
            <ProfileTicket
              backgroundColor="#f0f0f0"
              textColor="#333333"
              profileImageSrc="/testimg.jpg"
              username="김새봄"
              followers={100}
              followees={100}
              introduction="안녕하세요? 이 커뮤니티의 빛과 소금입니다."
            />
          </div>

          {/* 나머지 컴포넌트들 - 모바일에서 세로로 배치 */}
          <div className="flex flex-col space-y-4 m-4">
            <StatusSection
              onNotificationClick={handleNotificationClick}
              onParticipationClick={handleParticipationClick}
              onMomentClick={handleMomentClick}
              activeOption={activeOption}
              // onActiveChange={setActiveOption}
            />
            <StatusTabInbox type={activeOption} />
            <TicketBookSection />
          </div>
        </div>

        {/* 데스크톱: 가로 레이아웃 */}
        <div className="hidden lg:flex">
          {/* 왼쪽 영역 - ProfileTicket */}
          <div className="w-1/4 flex items-center justify-center m-4">
            <ProfileTicket
              backgroundColor="#f0f0f0"
              textColor="#333333"
              profileImageSrc="/testimg.jpg"
              username="김새봄"
              followers={100}
              followees={100}
              introduction="안녕하세요? 이 커뮤니티의 빛과 소금입니다."
            />
          </div>

          {/* 오른쪽 영역 - 나머지 컴포넌트들 */}
          <div className="w-3/4 flex flex-col justify-center items-stretch m-4 space-y-4">
            <StatusSection
              onNotificationClick={handleNotificationClick}
              onParticipationClick={handleParticipationClick}
              onMomentClick={handleMomentClick}
              activeOption={activeOption}
              // onActiveChange={setActiveOption}
            />
            <StatusTabInbox type={activeOption} />
            <TicketBookSection />
          </div>
        </div>
    </>
  );
}
