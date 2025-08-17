import React from "react";
import Input from "@/components/atoms/input";
import IconButton from "@/components/atoms/icon-button";

interface SearchBarProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSearch: () => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  required?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onSearch,
  placeholder = "검색어를 입력하세요",
  className = "",
  disabled = false,
  required = false,
}) => {
  return (
    <div className={`relative w-full ${className}`}>
      <Input
        type="search"
        value={value}
        onChange={onChange}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSearch();
        }}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className="!rounded-full pl-5 pr-12 py-3 bg-white border-gray-300 shadow-sm"
      />

      <div className="absolute right-2 top-1/2 -translate-y-1/2">
        <IconButton
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="16"
              width="16"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path
                d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 
                6.5 6.5 0 109.5 16c1.61 0 3.09-.59 
                4.23-1.57l.27.28v.79l5 4.99L20.49 
                19l-4.99-5zM9.5 14C7.01 14 5 11.99 
                5 9.5S7.01 5 9.5 5 14 7.01 14 
                9.5 11.99 14 9.5 14z"
              />
            </svg>
          }
          size="sm"
          onClick={onSearch}
          color="gray"
        />
      </div>
    </div>
  );
};

export default SearchBar;
