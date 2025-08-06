import React from "react";
import { colorMap, type ColorVariant } from "@/style/color-map";


interface SectionTitleProps {
  children: React.ReactNode;
  color?: ColorVariant | "none";
  className?: string;
}

const SectionTitle: React.FC<SectionTitleProps> = ({ 
  children, 
  color = "none", 
  className = "" 
}) => {
  // 색상 결정 로직
  const getTextColor = () => {
    if (color !== "none") {
      return colorMap[color];
    }
    return 'inherit';
  };

  // className에 텍스트 색상이 없고 color도 "none"이면 기본 색상 추가
  const finalClassName = color === "none" && !className.includes('text-') 
    ? `${className} text-gray-900`.trim()
    : className;

  return (
    <h2 
      className={`text-xl font-bold ${finalClassName}`}
      style={{ color: getTextColor() }}
    >
      {children}
    </h2>
  );
};

export default SectionTitle; 