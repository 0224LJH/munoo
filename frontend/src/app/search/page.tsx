"use client";
import { useState } from "react";
import SearchBar from "@/components/organisms/searchbar";
import SectionTitle from "@/components/atoms/section-title";
import OptionSelection from "@/components/organisms/option-selection";

export default function ExamplePage() {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("channel");

  const handleSearch = () => {
    console.log("🔍 검색어:", query);
  };

  const handleTabChange = (tabValue: string) => {
    setActiveTab(tabValue);
  };

  const searchTabs = [
    { label: "채널", value: "channel" },
    { label: "피드", value: "feed" },
    { label: "이용자", value: "user" },
  ];

  const renderSearchContent = () => {
    switch (activeTab) {
      case "channel":
        return (
          <div className="mt-5 bg-amber-100 text-center py-3">
            채널에서의 결과
          </div>
        );
      case "feed":
        return (
          <div className="mt-5 bg-amber-100 text-center py-3">
            피드에서의 결과
          </div>
        );
      case "user":
        return (
          <div className="mt-5 bg-amber-100 text-center py-3">
            이용자에서의 결과
          </div>
        );
      default:
        return (
          <div className="mt-5 bg-amber-100 text-center py-3">
            채널에서의 결과
          </div>
        );
    }
  };

  return (

    <div className="max-w-xl mx-auto mt-10">
      <SearchBar
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onSearch={handleSearch}
        placeholder="축제 이름을 입력하세요"
      />

      <div className="mt-10">
        <SectionTitle>검색했을 땐 이렇게 뜰거에요</SectionTitle>

        <div className="mt-10">
          <OptionSelection
            tabs={searchTabs}
            activeTab={activeTab}
            onTabChange={handleTabChange}
          />

          {renderSearchContent()}
        </div>
      </div>

    </div>


    
  );
}
