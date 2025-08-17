import { useState } from "react";

type TabType = "color" | "sticker" | "title" | "text";

interface ProfileTicketNavBarProps {
  onTabChange?: (tab: TabType) => void;
  activeTab?: TabType;
}

export default function ProfileTicketNavBar({
  onTabChange,
  activeTab = "color",
}: ProfileTicketNavBarProps) {
  const [currentTab, setCurrentTab] = useState<TabType>(activeTab);

  const handleTabClick = (tabId: TabType) => {
    setCurrentTab(tabId);
    onTabChange?.(tabId);
  };

  return (
    <div className="flex justify-center mb-6">
      <div className="flex gap-4">
        {/* 색상 선택 탭 */}
        <button
          onClick={() => handleTabClick("color")}
          className={`px-8 py-4 text-base font-medium transition-all duration-200 border-b-2 ${
            currentTab === "color"
              ? "text-orange-600 border-orange-600"
              : "text-gray-600 hover:text-gray-900 border-transparent"
          }`}
        >
          색상 선택
        </button>

        {/* 스티커 추가 탭 */}
        <button
          onClick={() => handleTabClick("sticker")}
          className={`px-8 py-4 text-base font-medium transition-all duration-200 border-b-2 ${
            currentTab === "sticker"
              ? "text-orange-600 border-orange-600"
              : "text-gray-600 hover:text-gray-900 border-transparent"
          }`}
        >
          스티커 추가
        </button>

        {/* 칭호 선택 탭 */}
        <button
          onClick={() => handleTabClick("title")}
          className={`px-8 py-4 text-base font-medium transition-all duration-200 border-b-2 ${
            currentTab === "title"
              ? "text-orange-600 border-orange-600"
              : "text-gray-600 hover:text-gray-900 border-transparent"
          }`}
        >
          칭호 선택
        </button>

        {/* 텍스트 추가 탭 */}
        <button
          onClick={() => handleTabClick("text")}
          className={`px-8 py-4 text-base font-medium transition-all duration-200 border-b-2 ${
            currentTab === "text"
              ? "text-orange-600 border-orange-600"
              : "text-gray-600 hover:text-gray-900 border-transparent"
          }`}
        >
          텍스트 추가
        </button>
      </div>
    </div>
  );
}
