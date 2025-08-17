import { Subscribe, User } from "@/types/common";

export const users: User[] = [
  {
    id: 1,
    userName: "Kim_Munoo",
    profileImageUrl: "/testimg.jpg",
    introduction: "김씨",
    handle: "Kim_Munoo",
  },
  {
    id: 2,
    userName: "Lee_Munoo",
    profileImageUrl: "/testimg.jpg",
    introduction: "이씨",
    handle: "Lee_Munoo",
  },
  {
    id: 3,
    userName: "Park_Munoo",
    profileImageUrl: "/testimg.jpg",
    introduction: "박씨",
    handle: "Park_Munoo",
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
