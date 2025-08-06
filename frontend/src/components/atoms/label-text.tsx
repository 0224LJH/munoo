// label-text.tsx
import React from "react";
import clsx from "clsx";
import { colorMap, ColorVariant } from "@/style/color-map";

interface BaseLabelProps {
  value: string;
  color?: ColorVariant | "none";
  className?: string;
  direction?: "row" | "col";
}

interface UsernameLabelProps extends BaseLabelProps {
  variant: "username";
  color?: ColorVariant | "none";
}

interface TitleLabelProps extends BaseLabelProps {
  variant: "title";
  color?: ColorVariant | "none";
}

type LabelProps = UsernameLabelProps | TitleLabelProps;

export default function Label({
  variant,
  value,
  color = "gray",
  className = "",
  direction = "row",
}: LabelProps) {
  // 색상 적용 로직
  const getTextColor = () => {
    if (color === "none") return "inherit";
    return colorMap[color];
  };

  // variant별 기본 스타일
  const getVariantStyles = () => {
    switch (variant) {
      case "username":
        return "font-semibold text-base";
      case "title":
        return "text-lg font-medium";
      default:
        return "";
    }
  };

  // className 우선순위 체크
  const hasColorClass = className.includes("text-");

  const finalClassName = clsx(
    getVariantStyles(),
    {
      "text-gray-900":
        !hasColorClass && color === "none" && variant === "username",
    },
    className
  );

  const labelStyle =
    !hasColorClass && color !== "none" ? { color: getTextColor() } : {};

  return (
    <p
      className={clsx(
        "flex items-center","text-sm",
        direction === "col" ? "flex-col" : "flex-row",
        finalClassName
      )}
      style={labelStyle}
    >
      {value}
    </p>
  );
}
