"use client";

import React from "react";
import UserItem from "./user-item";


interface User {
  id: string;
  username: string;
  profileImageUrl: string;
  subtext?: string;
}

interface UserListProps {
  users: User[];
  onUserClick?: (user: User) => void;
  className?: string;
}

const UserList: React.FC<UserListProps> = ({ users, onUserClick, className = "" }) => {
  return (
    <div className={`flex flex-col gap-0.5 ${className}`}>
      {users.map((user) => (
        <UserItem
          key={user.id}
          username={user.username}
          profileImageUrl={user.profileImageUrl}
          subtext={user.subtext}
          onClick={() => onUserClick?.(user)}
          withBorder
        />
      ))}
    </div>
  );
};

export default UserList;
