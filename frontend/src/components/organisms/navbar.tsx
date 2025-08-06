"use client";

import IconLabelItem from "./icon-label-item"; 
import Link from "next/link";

const NavBar = () => {
  return (
    <div className="fixed top-4 left-0 right-0 flex justify-center z-50">
      <div className="bg-white shadow-md inline-flex gap-1.5 px-5 py-2 rounded-full items-center border border-orange-500">
        <Link href="/feed">
          <IconLabelItem
            label="피드"
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.5 3.75a5.25 5.25 0 0 1 3.75 9l-7.5 7.5-7.5-7.5a5.25 5.25 0 1 1 7.5-7.5z"
                />
              </svg>
            }
          />
        </Link>

        <Link href="/home">
          <IconLabelItem
            label="홈"
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 12l9-9 9 9M4.5 10.5V21h15v-10.5"
                />
              </svg>
            }
          />
        </Link>

        <Link href="/profile">
          <IconLabelItem
            label="내 프로필"
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 9h.01M9 9h.01M8.5 15a5.5 5.5 0 0 0 7 0M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z"
                />
              </svg>
            }
          />
        </Link>

        <Link href="/search">
        <IconLabelItem
          label="검색"
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 1 5.3-12.8 7.5 7.5 0 0 1-5.3 12.8z"
              />
            </svg>
          }
          
        />
        </Link>
      </div>
    </div>
  );
};

export default NavBar;
