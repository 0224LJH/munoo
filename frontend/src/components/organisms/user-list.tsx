"use client";

import React from "react";
import UserItem from "./user-item";
import { SummaryUserInfo } from "@/types";

interface UserListProps {
  users: SummaryUserInfo[];
  className?: string;
}

const UserList: React.FC<UserListProps> = ({ users }) => {
  return (
    <div className={`flex flex-col gap-0.5 overflow-y-auto`}>
      {users.map((user) => (
        <UserItem
          key={user.id}
          id={user.id}
          handle={user.handle}
          profileImageUrl={user.profileImageUrl}
          introduction={user.introduction}
        />
      ))}
    </div>
  );
};

export default UserList;
