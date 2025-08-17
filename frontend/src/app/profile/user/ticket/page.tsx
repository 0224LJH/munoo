"use client";

import ProfileTicket from "@/components/atoms/profile-ticket";
import { getUserId } from "@/stores/userStore";
import { getUser } from "@/api/users";
import { UserInfo } from "@/types";
import { useEffect, useState } from "react";
import { showErrorGlobal } from "@/utils/toast";
import ProfileTicketDecoSection from "@/components/profile/profile-ticket-deco-section";
import MobileNotAllowedOverlay from "@/components/organisms/mobile-not-allowed-overlay";

export default function UserTicketPage() {
  const userId = getUserId();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState("#f0f0f0");
  const [textColor, setTextColor] = useState("#333333");

  useEffect(() => {
    fetchUser();

    // 화면 크기 체크 함수
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 1024); // 1024px 미만을 모바일/태블릿으로 판단
    };

    // 초기 체크
    checkScreenSize();

    // 리사이즈 이벤트 리스너 추가
    window.addEventListener("resize", checkScreenSize);

    // 클린업
    return () => window.removeEventListener("resize", checkScreenSize);
  }, [userId]);

  const fetchUser = async () => {
    const res = await getUser(userId as string);
    if (res.status && res.status > 400) {
      showErrorGlobal("유저 정보 조회 실패");
    } else {
      setUser(res.data as UserInfo);
    }
  };

  // 모바일/태블릿 제한 화면
  if (isMobile) {
    return (
      <MobileNotAllowedOverlay>
        <div className="flex items-center justify-center gap-8 p-6 h-screen w-full">
          <div className="flex-shrink-0 flex items-start justify-center">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 flex items-center justify-center">
              <ProfileTicket
                className="cursor-default"
                userId={userId as string}
                handle={user?.handle}
                profileImageUrl={user?.profileImageUrl}
                introduction={user?.introduction}
                isEdit={true}
                backgroundColor={backgroundColor}
                textColor={textColor}
              />
            </div>
          </div>
          <div className="flex-1">
            <ProfileTicketDecoSection 
              backgroundColor={backgroundColor}
              textColor={textColor}
              onBackgroundColorChange={setBackgroundColor}
              onTextColorChange={setTextColor}
            />
          </div>
        </div>
      </MobileNotAllowedOverlay>
    );
  }

  // PC 화면 (기존 레이아웃)
  return (
    <div className="flex items-center justify-center gap-8 p-6 h-screen w-full">
      {/* 가운데: 프로필 티켓 */}
      <div className="flex-shrink-0 flex items-start justify-center">
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 h-[600px] flex items-center justify-center">
          <ProfileTicket
            className="cursor-default"
            userId={userId as string}
            handle={user?.handle}
            profileImageUrl={user?.profileImageUrl}
            introduction={user?.introduction}
            isEdit={true}
            backgroundColor={backgroundColor}
            textColor={textColor}
          />
        </div>
      </div>

      {/* 오른쪽: 꾸미기 패널 */}
      <div className="flex-1">
        <ProfileTicketDecoSection 
          backgroundColor={backgroundColor}
          textColor={textColor}
          onBackgroundColorChange={setBackgroundColor}
          onTextColorChange={setTextColor}
        />
      </div>
    </div>
  );
}
