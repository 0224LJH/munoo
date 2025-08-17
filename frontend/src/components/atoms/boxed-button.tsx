import React from "react";
import clsx from "clsx";
import { colorMap, type ColorVariant } from "@/style/color-map";

interface BoxedButtonProps {
  children: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  className?: string;
  color?: ColorVariant;
  variant?: "outline" | "filled";
  size?: "xs" | "sm" | "md" | "lg";
  active?: boolean;
  disabled?: boolean;
}

export default function BoxedButton({
  children,
  onClick,
  className = "",
  color = "gray",
  variant = "filled",
  size = "md",
  active = false,
  disabled = false,
}: BoxedButtonProps) {
  // 통일된 variantClasses
  const variantClasses = {
    xs: "px-2 py-1 text-xs",
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg",
  };

  // RGB를 RGBA로 변환하는 함수
  const rgbToRgba = (rgb: string, alpha: number) => {
    const match = rgb.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (match) {
      const [, r, g, b] = match;
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    return rgb;
  };

  // 스타일 변형
  const getStyle = () => {
    if (disabled) {
      return { backgroundColor: "#9CA3AF", color: "#6B7280" }; // gray-400 background, gray-500 text
    }

    if (variant === "filled") {
      const finalColor = active
        ? rgbToRgba(colorMap[color], 0.6)
        : colorMap[color]; // 0.6 = 60% opacity
      return { backgroundColor: finalColor };
    }
    return { color: colorMap[color], borderColor: colorMap[color] };
  };

  // className에 색상 관련 클래스가 있으면 color prop 무시
  const hasColorClass = (() => {
    // 실제 색상 클래스만 체크 (예: bg-red-500, text-blue-600, border-green-400)
    const colorClassPattern =
      /\b(bg|text|border)-(red|blue|green|yellow|purple|pink|indigo|gray|black|white)(-\d+)?\b/;
    return colorClassPattern.test(className);
  })();
  const finalStyle = hasColorClass ? {} : getStyle();

  const baseClasses = clsx(
    "rounded-xl transition-opacity duration-300",
    "focus:outline-none focus:ring-0",
    variantClasses[size],
    {
      "text-white border": variant === "filled",
      "bg-white border": variant === "outline",
      "hover:opacity-80 cursor-pointer": !disabled,
      "opacity-50 cursor-not-allowed": disabled,
    },
    className
  );

  return (
    <button
      onClick={disabled ? undefined : onClick}
      className={baseClasses}
      style={finalStyle}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
