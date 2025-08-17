import { useState } from "react";
import SectionTitle from "../atoms/section-title";
import ProfileTicketNavBar from "./profile-ticket-nav-bar";
import { devLog, devError } from "@/utils/logger";

type TabType = "color" | "sticker" | "title" | "text";

export default function ProfileTicketDecoSectionV2() {
  const [activeTab, setActiveTab] = useState<TabType>("color");

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    devLog("Active tab changed to:", tab);
  };

  // 탭별 컨텐츠 컴포넌트들 (나중에 실제 컴포넌트로 교체 예정)
  const ColorSelectionContent = () => (
    <div className="text-center text-gray-500">색상 선택 컨텐츠</div>
  );

  const StickerAddContent = () => (
    <div className="text-center text-gray-500">스티커 추가 컨텐츠</div>
  );

  const TitleSelectionContent = () => (
    <div className="text-center text-gray-500">칭호 선택 컨텐츠</div>
  );

  const TextAddContent = () => (
    <div className="text-center text-gray-500">텍스트 추가 컨텐츠</div>
  );

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* 메인 컨테이너 박스 - 고정 높이 */}
      <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100 h-[600px] flex flex-col">
        <SectionTitle className="text-center">티켓 꾸미기</SectionTitle>
        <ProfileTicketNavBar
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
        {/* 탭별 컨텐츠 영역 - 스크롤 가능 */}
        <div className="mt-6 flex-1 overflow-y-auto">
          {activeTab === "color" && <ColorSelectionContent />}
          {activeTab === "sticker" && <StickerAddContent />}
          {activeTab === "title" && <TitleSelectionContent />}
          {activeTab === "text" && <TextAddContent />}
        </div>
      </div>
    </div>
  );
}
