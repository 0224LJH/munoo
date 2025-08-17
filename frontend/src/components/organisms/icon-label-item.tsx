import React from "react";
import IconButton from "../atoms/icon-button";
import Label from "../atoms/label-text";

export interface IconLabelItemProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  direction?: "vertical" | "horizontal";
  variant?: "default" | "hover-reveal";
  isActive?: boolean;
  className?: string;
  iconSize?: number;
  gap?: "sm" | "md" | "lg";
}

const IconLabelItem = ({
  icon,
  label,
  onClick,
  direction = "vertical",
  variant = "default",
  isActive = false,
  className = "",
  iconSize = 28,
  gap = "md",
}: IconLabelItemProps) => {
  const isVertical = direction === "vertical";
  const isHoverReveal =
    direction === "horizontal" && variant === "hover-reveal";
  const gapClass = gap === "lg" ? "gap-4" : gap === "md" ? "gap-3" : "gap-2";

  return (
    <div
      className={[
        "group",
        isVertical ? "flex flex-col items-center" : "inline-flex items-center",
        gapClass,
        "px-3 py-2 rounded-md transition-colors duration-200 hover:bg-orange-200/40",
        isActive ? "text-[#FF8C32]" : "",
        className,
      ].join(" ")}
      onClick={onClick}
      role={onClick ? "button" : undefined}
    >
      <IconButton
        icon={icon}
        size="sm"
        color="none"
        dimensions={{ width: iconSize, height: iconSize }}
      />

      {isVertical ? (
        <Label
          value={label}
          variant="title"
          color={isActive ? "none" : "gray"}
        />
      ) : isHoverReveal ? (
        <span className="overflow-hidden whitespace-nowrap max-w-0 opacity-0 group-hover:max-w-xs group-hover:opacity-100 transition-all duration-300 ease-in-out">
          <Label
            value={label}
            variant="title"
            color={isActive ? "none" : "gray"}
          />
        </span>
      ) : (
        <Label
          value={label}
          variant="title"
          color={isActive ? "none" : "gray"}
        />
      )}
    </div>
  );
};

export default IconLabelItem;
