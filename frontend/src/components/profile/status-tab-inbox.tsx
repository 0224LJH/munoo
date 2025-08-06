"use client";

import { useState, useRef } from "react";
import NotificationList from "../organisms/notification-list";
import ChannelList from "../organisms/channel-list";
import MomentPreview from "./moment-preiview";
import TicketBookSection from "./ticket-book-section";
import { mockNotifications } from "../../data/mock-notification-data";
import { mockPrograms } from "../../data/mock-program-data";
import { mockMoments } from "../../data/mock-moments-data";

interface StatusTabInboxProps {
  type?: "notification" | "participation" | "moment" | "ticketbook";
}

export default function StatusTabInbox({ type = "notification" }: StatusTabInboxProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const notifications = mockNotifications;
  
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

  // 마우스/터치 이벤트 핸들러들
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setStartX(e.pageX - (containerRef.current?.offsetLeft || 0));
    setScrollLeft(containerRef.current?.scrollLeft || 0);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - (containerRef.current?.offsetLeft || 0);
    const walk = (x - startX) * 2;
    if (containerRef.current) {
      containerRef.current.scrollLeft = scrollLeft - walk;
    }
  };

  // 터치 이벤트 핸들러들
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    setStartX(e.touches[0].pageX - (containerRef.current?.offsetLeft || 0));
    setScrollLeft(containerRef.current?.scrollLeft || 0);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.touches[0].pageX - (containerRef.current?.offsetLeft || 0);
    const walk = (x - startX) * 2;
    if (containerRef.current) {
      containerRef.current.scrollLeft = scrollLeft - walk;
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // 휠 스크롤 이벤트 핸들러
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (containerRef.current) {
      containerRef.current.scrollLeft += e.deltaY;
    }
  };

  // 참여(구독) 타입일 때 ChannelList 렌더링
  if (type === "participation") {
    return (
      <div className="relative w-full h-96">
        <ChannelList subscriptions={subscriptions} />
      </div>
    );
  }

  // 티켓북 타입일 때 TicketBookSection 렌더링
  if (type === "ticketbook") {
    return (
      <div className="relative w-full h-96">
        <div className="flex items-center justify-center h-22 text-gray-400">
          여기 뭔가 들어가면 좋을 것 같다는 생각
        </div>
        <TicketBookSection />
      </div>
    );
  }

  // 모먼트 타입일 때 캐러셀 형태로 렌더링
  if (type === "moment") {
    if (moments.length === 0) {
      return (
        <div className="flex items-center justify-center h-96 text-gray-400">
          모먼트가 없습니다.
        </div>
      );
    }

    return (
      <div className="relative w-full h-96">
        {/* 스크롤 가능한 캐러셀 컨테이너 */}
        <div
          ref={containerRef}
          className="overflow-x-auto overflow-y-hidden scrollbar-hide"
          style={{ 
            scrollbarWidth: 'none', 
            msOverflowStyle: 'none',
            cursor: isDragging ? 'grabbing' : 'grab',
            width: '100%',
          }}
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeave}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onWheel={handleWheel}
        >
          <div className="flex space-x-3" style={{ width: '90%' }}>
            {moments.map((moment) => (
              <div key={moment.id} className="flex-shrink-0 w-1/3">
                <MomentPreview
                  moment={moment}
                  direction="vertical"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 알림이 없을 때
  if (notifications.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 text-gray-400">
        알림이 없습니다.
      </div>
    );
  }

  // 기본 알림 타입일 때 NotificationList 렌더링
  return (
    <div className="relative w-full h-96">
      {/* 스크롤 가능한 캐러셀 컨테이너 */}
      <div
        ref={containerRef}
        className="overflow-x-auto overflow-y-hidden scrollbar-hide"
        style={{ 
          scrollbarWidth: 'none', 
          msOverflowStyle: 'none',
          cursor: isDragging ? 'grabbing' : 'grab',
          width: '100%',
        }}
        onMouseDown={handleMouseDown}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
      >
        <div className="flex space-x-3" style={{ width: '90%' }}>
          {notifications.map((notification) => (
            <div key={notification.id} className="flex-shrink-0 w-1/3">
              <NotificationList
                notifications={[notification]}
                onRead={handleRead}
                direction="vertical"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
