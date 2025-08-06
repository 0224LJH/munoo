import React from "react";
import clsx from "clsx";

interface DropdownItemProps {
  label: string;
  onClick: () => void;
  className?: string;
  disabled?: boolean;
}

export default function DropdownItem({ 
  label, 
  onClick, 
  className = "",
  disabled = false 
}: DropdownItemProps) {
  return (
    <li
      onClick={disabled ? undefined : onClick}
      className={clsx(
        "px-3 py-2 cursor-pointer text-gray-700 hover:bg-gray-100 hover:text-gray-900",
        "transition-colors duration-150 text-sm",
        "first:rounded-t-md last:rounded-b-md",
        "disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:bg-transparent",
        className
      )}
    >
      {label}
    </li>
  );
}
