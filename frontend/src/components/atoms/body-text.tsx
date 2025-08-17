import React from "react";
import clsx from "clsx";
import { colorMap, type ColorVariant } from "@/style/color-map";

interface BodyTextProps {
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "base" | "lg";     // 텍스트 크기
  weight?: "normal" | "medium" | "bold";
  color?: ColorVariant;
  align?: "left" | "center" | "right" ;
}

export default function BodyText({
  children,
  className = "",
  size = "base",
  weight = "normal",
  color = "gray",
  align = "left",
}: BodyTextProps) {
  const sizeMap = {
    sm: "text-sm",
    base: "text-base",
    lg: "text-lg",
  };

  const weightMap = {
    normal: "font-normal",
    medium: "font-medium",
    bold: "font-bold",
  };

  const alignMap = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  };

  // className에 텍스트 색상이 있으면 color prop 무시
  const hasTextColor = className.includes('text-');
  const finalStyle = hasTextColor ? {} : { color: colorMap[color] };

  return (
    <p
      className={clsx(
        "leading-relaxed",
        sizeMap[size],
        weightMap[weight],
        alignMap[align],
        className
      )}
      style={finalStyle}
    >
      {children}
    </p>
  );
}
