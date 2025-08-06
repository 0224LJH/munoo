"use client";

import ProfileTicket from "@/components/atoms/profile-ticket";
import ListBoxSection from "@/components/profile/list-box-section";
import ProfileTicketItem from "@/components/profile/profile-ticket-item";

export default function Profile() {
  return (
    <>
      {/* 모바일: 세로 레이아웃 */}
      <div className="lg:hidden flex flex-col">
        {/* ProfileTicket - 모바일에서 상단에 */}
        <div className="m-4 flex justify-center">
          <ProfileTicketItem />
        </div>

        {/* 나머지 컴포넌트들 - 모바일에서 세로로 배치 */}
        <div className="flex flex-col space-y-4 m-4">
          <ListBoxSection />
        </div>
      </div>

      {/* 데스크톱: 가로 레이아웃 */}
      <div className="hidden lg:flex w-full">
        {/* 왼쪽 영역 - ProfileTicket */}
        <div className="w-1/4 flex items-center justify-center m-4">
          <ProfileTicketItem />
        </div>

        {/* 오른쪽 영역 - StatusSection과 StatusTabInbox */}
        <div className="w-3/4 flex flex-col items-stretch m-4 space-y-4">
          <ListBoxSection />
        </div>
      </div>
    </>
  );
}
