import { useState } from "react";
import SectionTitle from "../atoms/section-title";
import ProfileTicketNavBar from "./profile-ticket-nav-bar";
import { devLog, devError } from "@/utils/logger";

type TabType = "color" | "sticker" | "title" | "text";

interface ProfileTicketDecoSectionProps {
  backgroundColor: string;
  textColor: string;
  onBackgroundColorChange: (color: string) => void;
  onTextColorChange: (color: string) => void;
}

export default function ProfileTicketDecoSection({
  backgroundColor,
  textColor,
  onBackgroundColorChange,
  onTextColorChange,
}: ProfileTicketDecoSectionProps) {
  const [activeTab, setActiveTab] = useState<TabType>("color");

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    devLog("Active tab changed to:", tab);
  };

  const handleBackgroundColorChange = (color: string) => {
    onBackgroundColorChange(color);
  };
  const handleTextColorChange = (color: string) => {
    onTextColorChange(color);
  };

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
          {activeTab === "color" && (
            <div className="flex-1 flex flex-col">
              <div className="flex flex-col space-y-6">
                {/* 배경색 선택 */}
                <div className="flex flex-col">
                  <h5 className="text-black font-normal mb-2">배경색 선택</h5>
                  <div className="flex items-center gap-4">
                    <input
                      type="color"
                      value={backgroundColor}
                      onChange={(e) =>
                        handleBackgroundColorChange(e.target.value)
                      }
                      className="w-12 h-12 border border-gray-300 rounded-lg cursor-pointer"
                    />
                    <span className="text-sm text-gray-600">
                      {backgroundColor}
                    </span>
                  </div>
                </div>

                {/* 텍스트 색상 선택 */}
                <div className="flex flex-col">
                  <h5 className="text-black font-normal mb-2">
                    텍스트 색상 선택
                  </h5>
                  <div className="flex items-center gap-4">
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => handleTextColorChange(e.target.value)}
                      className="w-12 h-12 border border-gray-300 rounded-lg cursor-pointer"
                    />
                    <span className="text-sm text-gray-600">{textColor}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          {activeTab === "sticker" && (
            <div className="text-center text-gray-500">스티커 추가 컨텐츠</div>
          )}
          {activeTab === "title" && (
            <div className="text-center text-gray-500">칭호 선택 컨텐츠</div>
          )}
          {activeTab === "text" && (
            <div className="text-center text-gray-500">텍스트 추가 컨텐츠</div>
          )}
        </div>
      </div>
    </div>
  );
}
