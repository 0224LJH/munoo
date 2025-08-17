"use client";

import React, { useState } from "react";
import IconLabelItem from "./icon-label-item";

export interface FilterItem {
  key: string;
  label: string;
  icon: React.ReactNode;
}

interface FilterPanelProps {
  items: FilterItem[];
  onSelect: (key: string) => void;
  defaultSelected?: string;
  direction?: "horizontal" | "vertical";
  className?: string;
}

const FilterPanel: React.FC<FilterPanelProps> = ({
  items,
  onSelect,
  defaultSelected = "",
  direction = "horizontal",
  className = "",
}) => {
  const [selected, setSelected] = useState<string>(defaultSelected);

  const handleSelect = (key: string) => {
    setSelected(key);
    onSelect(key);
  };

  return (
    <div className={`flex ${direction === "vertical" ? "flex-col" : "flex-row"} gap-3 ${className}`}>
      {items.map((item) => (
        <div
          key={item.key}
          className={`rounded-md cursor-pointer transition-colors px-1
            ${selected === item.key ? "bg-orange-100" : "hover:bg-orange-50"}`}
        >
          <IconLabelItem
            icon={item.icon}
            label={item.label}
            onClick={() => handleSelect(item.key)}
            direction="horizontal"
            variant="hover-reveal"
          />
        </div>
      ))}
    </div>
  );
};

export default FilterPanel;
