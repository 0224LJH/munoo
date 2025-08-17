import React, { useState } from "react"; 
import DropdownButton from "../atoms/dropdown-button";
import DropdownItem from "../atoms/dropdown-item";

interface DropdownProps {
  label: string;
  items: string[];
  onSelect: (item: string) => void;
  className?: string;
  disabled?: boolean;
  placeholder?: string;
  defaultOption?: string;
}

export default function Dropdown({ 
  label, 
  items, 
  onSelect, 
  className = "",
  disabled = false,
  placeholder = "선택하세요",
  defaultOption
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string>(defaultOption || "");

  const toggleDropdown = () => {
    if (!disabled) {
      setIsOpen((prev) => !prev);
    }
  };

  const handleSelect = (item: string) => {
    setSelectedOption(item);
    onSelect(item);
    setIsOpen(false);
  };

  const displayText = selectedOption || placeholder;

  return (
    <div className={`relative ${className}`}>
      <DropdownButton 
        label={displayText} 
        onClick={toggleDropdown}
        disabled={disabled}
      />
      {isOpen && (
        <ul className="absolute mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg z-10 max-h-60 overflow-y-auto">
          {defaultOption && (
            <DropdownItem
              label={defaultOption}
              onClick={() => handleSelect(defaultOption)}
            />
          )}
          {items.map((item, index) => (
            <DropdownItem
              key={index}
              label={item}
              onClick={() => handleSelect(item)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}