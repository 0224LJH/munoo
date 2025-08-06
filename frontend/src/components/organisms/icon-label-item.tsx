import React from "react";
import IconButton from "../atoms/icon-button";
import Label from "../atoms/label-text";

export interface IconLabelItemProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  direction?: "vertical" | "horizontal";
  variant?: "default" | "hover-reveal";
}

const IconLabelItem = ({
  icon,
  label,
  onClick,
  direction = "vertical",
  variant = "default",
}: IconLabelItemProps) => {
  const isVertical = direction === "vertical";
  const isHoverReveal =
    direction === "horizontal" && variant === "hover-reveal";

  return (
    <div
      className={`group flex ${
        isVertical ? "flex-col items-center" : "inline-flex items-center"
      } 
        gap-[2px] px-2 py-1 rounded-md transition-colors duration-200 hover:bg-orange-200/40`}
      onClick={onClick}
    >
      <IconButton
        icon={icon}
        size="sm"
        dimensions={{ width: 20, height: 20 }}
      />

      {isVertical ? (
        <Label value={label} variant="title" />
      ) : isHoverReveal ? (
        <span
          className={`
            overflow-hidden whitespace-nowrap
            max-w-0 opacity-0
            group-hover:max-w-xs group-hover:opacity-100
            transition-all duration-300 ease-in-out
          `}
        >
          <Label value={label} variant="title" />
        </span>
      ) : (
        <Label value={label} variant="title" />
      )}
    </div>
  );
};

export default IconLabelItem;
