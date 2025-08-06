// components/LinkButton.tsx

import React from "react";
import Link from "next/link";
import { colorMap, ColorVariant } from "@/style/color-map";
import clsx from "clsx";

interface LinkButtonProps {
  href: string;
  color?: ColorVariant | "none";
  buttonLabel: string;
  className?: string;
  variant?: "filled" | "outline";
  size?: "sm" | "md" | "lg";
}

const LinkButton: React.FC<LinkButtonProps> = ({
  href,
  buttonLabel,
  color = "gray",
  className = "",
  variant = "outline",
  size = "md",
}) => {
  const colorCode = color === "none" ? undefined : colorMap[color];

  const variantClasses = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg",
  };

  const baseClasses = clsx(
    "no-underline rounded-xl transition-all duration-300",
    variantClasses[size],
    {
      "text-white": variant === "filled",
      "bg-white text-black border": variant === "outline",
    },
    className
  );

  const style =
    variant === "filled" && colorCode
      ? { backgroundColor: colorCode }
      : variant === "outline" && colorCode
      ? {
          borderColor: colorCode,
          color: colorCode,
          borderWidth: "1px",
          borderStyle: "solid",
        }
      : {};

  return (
    <Link href={href} className={baseClasses} style={style}>
      {buttonLabel}
    </Link>
  );
};

export default LinkButton;
