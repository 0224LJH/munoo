import React from "react";
import ImageComponent from "../atoms/image";
import Label from "../atoms/label-text";

interface UserItemProps {
  username: string;
  profileImageUrl: string;
  subtext?: string;
  size?: number;
  onClick?: () => void;
  className?: string;
  withBorder?: boolean;
}

const UserItem: React.FC<UserItemProps> = ({
  username,
  profileImageUrl,
  subtext,
  size = 40,
  onClick,
  className = "",
  withBorder = false,
}) => {
  const borderClass = withBorder ? "border border-gray-200 shadow-sm rounded-lg" : "";

  return (
    <div
      className={`inline-flex items-center gap-3 p-3 ${borderClass} ${className}`}
    >
      {/* 클릭 가능한 버튼 역할 */}
      <button
        onClick={onClick}
        className="rounded-full focus:outline-none transition-transform duration-200 hover:scale-110"
        style={{ padding: 0, lineHeight: 0 }}
      >
        <ImageComponent
          variant="userProfile"
          src={profileImageUrl}
          width={size}
          height={size}
        />
      </button>

      <div className="flex flex-col">
        <Label value={username} variant="username" className = "text-black" />
        {subtext && (
          <p className="text-sm text-gray-500">{subtext}</p>
        )}
      </div>
    </div>
  );
};

export default UserItem;
