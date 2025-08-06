import { Subscribe, User } from "@/types/common";

export const users: User[] = [
  {
    id: 1,
    username: "test user1",
    handle: "test1",
    profileUrl: "/test_profile.png",
    introduction: "test1 bio",
  },
  {
    id: 2,
    username: "test user2",
    handle: "test2",
    profileUrl: "/test_profile.png",
    introduction: "test2 bio",
  },
];

export const subscribes: Subscribe[] = [
  {
    id: 1,
    userId: 1,
    programId: 1,
    active: true,
    createdAt: "2025-01-01",
  },
  {
    id: 2,
    userId: 1,
    programId: 2,
    active: false,
    createdAt: "2025-01-01",
  },
  {
    id: 3,
    userId: 1,
    programId: 3,
    active: false,
    createdAt: "2025-01-01",
  },
  {
    id: 4,
    userId: 1,
    programId: 7,
    active: true,
    createdAt: "2025-01-01",
  },
];

export const currentUser = users[0];
