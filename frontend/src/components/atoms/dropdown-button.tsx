import React from "react";
import clsx from "clsx";
import { colorMap } from "@/style/color-map";

interface DropdownButtonProps {
  label: string;
  onClick: () => void;
  className?: string;
  disabled?: boolean;
}

export default function DropdownButton({
  label,
  onClick,
  className = "",
  disabled = false,
}: DropdownButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        "w-full px-3 py-2 bg-white text-gray-700 border border-gray-300 rounded-md",
        "hover:bg-gray-50 hover:border-gray-400 transition-colors duration-200",
        "focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent",
        "disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed",
        "text-left flex items-center justify-between",
        className
      )}
      style={{
        '--tw-ring-color': colorMap.orange,
        '--tw-ring-opacity': '0.5'
      } as React.CSSProperties}
    >
      <span className="truncate">{label}</span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="w-4 h-4 ml-2 flex-shrink-0"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m19.5 8.25-7.5 7.5-7.5-7.5"
        />
      </svg>
    </button>
  );
}
