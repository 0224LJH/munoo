import React from "react";
import { colorMap, type ColorVariant } from "@/style/color-map";

interface BadgeProps {
  count: number;
  color?: ColorVariant;
  className?: string;
  maxDisplay?: number; // 최대 표시 숫자 (기본: 99)
  position?: "top-right" | "top-left" | "bottom-right" | "bottom-left" | "none";
  showZero?: boolean;
}

export default function Badge({ 
  count, 
  color = 'gray', 
  className = "",
  maxDisplay = 99,
  position = "none",
  showZero = false,
}: BadgeProps) {
  
  // 숫자 표시 로직
  const displayText = count > maxDisplay ? `${maxDisplay}+` : count.toString();
  
  // 위치별 스타일
  const getPositionStyle = () => {
    switch (position) {
      case "top-right":
        return "absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2";
      case "top-left":
        return "absolute top-0 left-0 transform -translate-x-1/2 -translate-y-1/2";
      case "bottom-right":
        return "absolute bottom-0 right-0 transform translate-x-1/2 translate-y-1/2";
      case "bottom-left":
        return "absolute bottom-0 left-0 transform -translate-x-1/2 translate-y-1/2";
      default:
        return "";
    }
  };
  
  // 숫자 길이에 따른 동적 스타일
  const getBadgeStyle = () => {
    const baseStyle = {
      backgroundColor: colorMap[color],
      minWidth: '20px',
      height: '20px',
      padding: '0 6px',
    };

    // 숫자 길이에 따른 동적 조정
    if (displayText.length === 1) {
      return { ...baseStyle, width: '20px', padding: '0' };
    } else if (displayText.length === 2) {
      return { ...baseStyle, padding: '0 4px' };
    } else {
      return { ...baseStyle, padding: '0 6px' };
    }
  };

  if (!showZero && count <= 0) return null;

  return (
      <span
        className={`inline-flex items-center justify-center text-xs font-bold text-white rounded-full ${getPositionStyle()} ${className}`}
        style={getBadgeStyle()}
      >
        {displayText}
      </span>
  );
}
