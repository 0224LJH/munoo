import React from "react";
import ImageComponent from "../atoms/image";
import Label from "../atoms/label-text";
import { SummaryUserInfo } from "@/types";
import Link from "next/link";

interface UserItemProps extends SummaryUserInfo {
  size?: number;
  onClick?: () => void;
  className?: string;
  withBorder?: boolean;
}

const UserItem: React.FC<UserItemProps> = ({
  id,
  handle,
  profileImageUrl,
  introduction,
  size = 40,
  onClick,
  className = "",
  withBorder = false,
}) => {
  const borderClass = withBorder
    ? "border border-gray-200 shadow-sm rounded-lg"
    : "";

  return (
<div
  className={`flex flex-row items-center gap-3 p-3 cursor-pointer ${borderClass} ${className}`}
>
  <Link
    key={id}
    href={`/profile?userId=${id}`}
    className="flex flex-row items-center gap-3 min-w-0"
  >
    <div className="flex-shrink-0">
      <ImageComponent
        variant="userProfile"
        src={profileImageUrl}
        width={size}
        height={size}
      />
    </div>

    <div className="flex flex-row items-center gap-2 min-w-0">
      <Label
        value={handle}
        variant="username"
        className="text-black font-medium truncate"
      />
      {introduction && (
        <p className="text-sm text-gray-500 truncate">{introduction}</p>
      )}
    </div>
  </Link>
</div>

  );
};

export default UserItem;
