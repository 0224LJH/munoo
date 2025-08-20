import { useState } from "react";
import SectionTitle from "../atoms/section-title";
import ProfileTicketNavBar from "./profile-ticket-nav-bar";
import { devLog } from "@/utils/logger";
import { useProfileTicketStore } from "@/stores/profileTicketStore";

type TabType = "color" | "sticker" | "title" | "text";

export default function ProfileTicketDecoSection() {
  const [activeTab, setActiveTab] = useState<TabType>("color");
  
  // Zustand 스토어에서 색상 상태와 액션 가져오기
  const { 
    backgroundColor, 
    textColor, 
    setBackgroundColor, 
    setTextColor 
  } = useProfileTicketStore();

  const handleBackgroundColorChange = (color: string) => {
    setBackgroundColor(color);
  };

  const handleTextColorChange = (color: string) => {
    setTextColor(color);
  };
  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    devLog("Active tab changed to:", tab);
  };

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
          <form>
            {activeTab === "color" && (
              <div>
                <div className="flex-1 flex flex-col">
                  <div className="flex flex-col space-y-6">
                    {/* 배경색 선택 */}
                    <div className="flex flex-col">
                      <h5 className="text-black font-normal mb-2">
                        배경색 선택
                      </h5>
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
                          onChange={(e) =>
                            handleTextColorChange(e.target.value)
                          }
                          className="w-12 h-12 border border-gray-300 rounded-lg cursor-pointer"
                        />
                        <span className="text-sm text-gray-600">
                          {textColor}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {activeTab === "sticker" && <StickerAddContent />}
            {activeTab === "title" && <TitleSelectionContent />}
            {activeTab === "text" && <TextAddContent />}
          </form>
        </div>
      </div>
    </div>
  );
}
