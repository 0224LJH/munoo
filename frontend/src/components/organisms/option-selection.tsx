// components/organisms/tab-section.tsx

"use client";
import React, { useState } from "react";
import Label from "@/components/atoms/label-text";

interface OptionSelectionProps {
  tabs: {
    label: string;
    value: string;
  }[];
  activeTab?: string;
  onTabChange?: (tabValue: string) => void;
  className?: string;
}

const OptionSelection: React.FC<OptionSelectionProps> = ({
  tabs,
  activeTab: externalActiveTab,
  onTabChange,
  className = "",
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState(
    tabs[0]?.value || ""
  );

  const activeTab =
    externalActiveTab !== undefined ? externalActiveTab : internalActiveTab;

  const handleTabClick = (tabValue: string) => {
    if (onTabChange) {
      onTabChange(tabValue);
    } else {
      setInternalActiveTab(tabValue);
    }
  };

  return (

    <div className={`flex w-full justify-around pb-1 ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => handleTabClick(tab.value)}
          className={`pb-1 border-b-2 transition-colors ${
            activeTab === tab.value
              ? "border-orange-500 text-orange-600 font-semibold"
              : "border-transparent text-gray-500 hover:text-orange-400"
          }`}
        >
          <Label
            variant="title"
            value={tab.label}
            color={activeTab === tab.value ? "orange" : "gray"}
          />
        </button>
      ))}
    </div>
  );
};

export default OptionSelection;
