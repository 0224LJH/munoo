"use client";

import React from "react";
import { colorMap, type ColorVariant } from "@/style/color-map";

export interface IconButtonProps {
  icon: React.ReactNode;
  size?: "xs" | "sm" | "md" | "lg";
  color?: ColorVariant | "none";
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  dimensions?: { width: number; height: number };
}

const IconButton: React.FC<IconButtonProps> = ({
  icon,
  size = "md",
  color,
  className = "",
  onClick,
  disabled = false,
  dimensions,
}) => {
  // Size mapping
  const sizeMap = {
    xs: 20,
    sm: 32,
    md: 40,
    lg: 48,
  };

  // Button styles
  const getButtonStyles = () => {
    // color가 없거나 "none"이면 부모 색상 상속
    if (!color || color === "none") {
      return {
        backgroundColor: "transparent",
        color: "inherit",
      };
    }

    // color가 있으면 투명 배경에 해당 색상의 아이콘
    return {
      backgroundColor: "transparent",
      color: colorMap[color],
    };
  };

  const buttonSize = sizeMap[size];
  const buttonStyles = getButtonStyles();
  const width = dimensions?.width ?? buttonSize;
  const height = dimensions?.height ?? buttonSize;

  return (
    <button
      disabled={disabled}
      className={`flex items-center justify-center rounded-full hover:cursor-pointer transition-all duration-200 ${className}`}
      style={{
        width,
        height,
        ...buttonStyles,
        opacity: disabled ? 0.5 : 1,
      }}
      onClick={onClick}
    >
      <div className="w-full h-full flex items-center justify-center">
        {icon}
      </div>
    </button>
  );
};

export default IconButton;
