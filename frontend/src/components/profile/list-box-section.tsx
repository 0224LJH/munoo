"use client";

import { useState } from "react";
import NotificationList from "../organisms/notification-list";
import ChannelList from "../organisms/channel-list";
import StatusSection from "./status-section";
import TicketBookSection from "./ticket-book-section";
import { mockNotifications } from "../../data/mock-notification-data";
import { mockPrograms } from "../../data/mock-program-data";
import { mockMoments } from "../../data/mock-moments-data";
import MomentPreview from "./moment-preiview";

type OptionType = "notification" | "participation" | "moment" | "ticketbook";

interface ListBoxSectionProps {
  className?: string;
}

export default function ListBoxSection({ className }: ListBoxSectionProps) {
  const [activeOption, setActiveOption] = useState<OptionType>("ticketbook");

  // 이벤트 핸들러들을 최상위에서 정의
  const handleNotificationClick = () => {
    console.log("알림 클릭 - ListBoxSection에서 처리");
    setActiveOption("notification");
  };

  const handleParticipationClick = () => {
    console.log("참여 클릭 - ListBoxSection에서 처리");
    setActiveOption("participation");
  };

  const handleMomentClick = () => {
    console.log("모먼트 클릭 - ListBoxSection에서 처리");
    setActiveOption("moment");
  };

  const handleTicketBookClick = () => {
    console.log("티켓북 클릭 - ListBoxSection에서 처리");
    setActiveOption("ticketbook");
  };

  // 구독 데이터 생성 (mockPrograms를 기반으로)
  const subscriptions = mockPrograms.map((program, index) => ({
    id: index + 1,
    user_id: 1, // 현재 사용자 ID
    program_id: program.id,
    active: index === 0, // 첫 번째만 활성화
    icon: program.thumbnail_url,
  }));

  // 모먼트 데이터를 IMoment 인터페이스에 맞게 변환
  const moments = mockMoments.map((moment) => ({
    id: moment.id,
    title: moment.title,
    content: moment.content,
    createdAt: new Date(moment.created_at),
    updatedAt: new Date(moment.created_at),
    user: {
      userId: moment.owner.id,
      userName: moment.owner.nickname,
    },
  }));

  const handleRead = (id: number) => {
    // 알림 읽기 처리 로직
    console.log("알림 읽음:", id);
  };

  const renderContent = () => {
    switch (activeOption) {
      case "notification":
        return (
          <div className="flex-1 overflow-y-auto h-full">
            <div className="flex max-h-100">
              <NotificationList
                notifications={mockNotifications}
                onRead={handleRead}
                direction="vertical"
              />
            </div>
          </div>
        );

      case "participation":
        return (
          <div className="flex-1 overflow-y-auto h-full">
            <div className="flex max-h-100">
              <ChannelList subscribes={subscriptions} direction="horizontal" />
            </div>
          </div>
        );

      case "moment":
        return (
          <div className="flex-1 overflow-y-auto h-full">
            <div className="flex flex-col max-h-100 space-y-3 w-full">
              {moments.map((moment) => (
                <div key={moment.id} className="w-full">
                  <MomentPreview moment={moment} direction="vertical" />
                </div>
              ))}
            </div>
          </div>
        );

      case "ticketbook":
        return (
          <div className="flex-1 overflow-y-auto h-full">
            <div className="flex items-center justify-center h-20 text-gray-400">
              여기 뭔가 들어가면 좋을 것 같다는 생각
            </div>
            <TicketBookSection />
          </div>
        );

      default:
        return (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            선택된 옵션이 없습니다.
          </div>
        );
    }
  };

  return (
    <div className={`flex flex-col h-full ${className || ""}`}>
      {/* 상단: StatusSection (옵션 선택 버튼들) */}
      <div className="flex-shrink-0 mb-4">
        <StatusSection
          onNotificationClick={handleNotificationClick}
          onParticipationClick={handleParticipationClick}
          onMomentClick={handleMomentClick}
          onTicketBookClick={handleTicketBookClick}
          activeOption={activeOption}
          onActiveChange={setActiveOption}
        />
      </div>

      {/* 하단: 선택된 옵션에 따른 리스트 컨텐츠 */}
      <div className="flex-1">{renderContent()}</div>
    </div>
  );
}
