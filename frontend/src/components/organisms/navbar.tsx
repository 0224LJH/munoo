"use client";

import Link from "next/link";
import { useUserStore } from "@/stores/userStore";
import IconLabelItem from "./icon-label-item";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import AuthButton from "./auth-button";

const NavBar = () => {
  const { user, hasHydrated } = useUserStore();
  const userId = user?.userId;
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  // 라우트 변경 시 닫기 (하이드레이션 끝난 뒤에만)
  useEffect(() => {
    if (!hasHydrated) return;
    setOpen(false);
  }, [pathname, hasHydrated]);

  // ESC + 스크롤 락 (open일 때만 동작)
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  // 바깥 클릭 닫기 (open일 때만 동작)
  useEffect(() => {
    if (!open) return;

    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!drawerRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const ready = hasHydrated;

  return (
    <>
      {/* 트리거 버튼 */}
      <div className="fixed top-4 right-4 z-[101]">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="app-drawer"
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          onClick={() => ready && setOpen((v) => !v)}
          disabled={!ready}
          className="h-12 w-12 rounded-full border border-orange-500 bg-white shadow-md flex items-center justify-center transition disabled:opacity-50"
        >
          {open ? (
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 6l12 12M18 6l-12 12"
              />
            </svg>
          ) : (
            <svg
              width="25"
              height="25"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            >
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h10" />
            </svg>
          )}
        </button>
      </div>

      {/* 백드롭 */}
      <div
        className={[
          "fixed inset-0 z-[100] bg-black/40 transition-opacity",
          open && ready
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none",
        ].join(" ")}
      />

      {/* 드로어 */}
      <aside
        id="app-drawer"
        ref={drawerRef}
        className={[
          "fixed inset-y-0 right-0 z-[101] w-80 max-w-[90vw] bg-white shadow-2xl border-l border-orange-200",
          "transform transition-transform duration-200 will-change-transform",
          open && ready ? "translate-x-0" : "translate-x-full",
          "flex flex-col",
        ].join(" ")}
        role="dialog"
        aria-modal="true"
      >
        {/* 헤더: 메뉴 + (로그인/로그아웃) + 닫기 */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-semibold leading-none text-sm">메뉴 </span>
            <span aria-hidden className="h-4 w-px bg-gray-200 ml-2" />
            <AuthButton
              layout="inline"
              className="h-8 px-3 py-1.5 text-sm"
              onAction={() => setOpen(false)} // 클릭 시 드로어 닫기
            />
          </div>
          <button
            aria-label="메뉴 닫기"
            className="p-2 rounded-md hover:bg-gray-100"
            onClick={() => setOpen(false)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 6l12 12M18 6l-12 12"
              />
            </svg>
          </button>
        </div>

        <nav className="py-1">
          <ul className="divide-y divide-gray-200">
            <li className="hover:bg-orange-200/40">
              <Link
                href="/home"
                onClick={() => setOpen(false)}
                className="block px-4 py-3"
              >
                <IconLabelItem
                  label="홈"
                  icon={
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      fill="none"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 12l9-9 9 9M4.5 10.5V21h15v-10.5"
                      />
                    </svg>
                  }
                  direction="horizontal"
                  iconSize={28}
                  gap="lg"
                  className="text-[15px]"
                />
              </Link>
            </li>

            <li className="hover:bg-orange-200/40">
              <Link
                href="/search"
                onClick={() => setOpen(false)}
                className="block px-4 py-3"
              >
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
                  direction="horizontal"
                  iconSize={28}
                  gap="lg"
                  className="text-[15px]"
                />
              </Link>
            </li>

            <li className="hover:bg-orange-200/40">
              <Link
                href="/feed"
                onClick={() => setOpen(false)}
                className="block px-4 py-3"
              >
                <IconLabelItem
                  label="피드"
                  icon={
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      fill="none"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M16.5 3.75a5.25 5.25 0 0 1 3.75 9l-7.5 7.5-7.5-7.5a5.25 5.25 0 1 1 7.5-7.5z"
                      />
                    </svg>
                  }
                  direction="horizontal"
                  iconSize={28}
                  gap="lg"
                  className="text-[15px]"
                />
              </Link>
            </li>

            <li className="hover:bg-orange-200/40">
              {userId ? (
                <Link
                  href={`/profile?userId=${userId}`}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3"
                >
                  <IconLabelItem
                    label="내 프로필"
                    icon={
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        fill="none"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 9h.01M9 9h.01M8.5 15a5.5 5.5 0 0 0 7 0M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z"
                        />
                      </svg>
                    }
                    direction="horizontal"
                    iconSize={28}
                    gap="lg"
                    className="text-[15px]"
                  />
                </Link>
              ) : (
                <div className="opacity-50 cursor-not-allowed px-4 py-3">
                  <IconLabelItem
                    label="내 프로필"
                    icon={
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        fill="none"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 9h.01M9 9h.01M8.5 15a5.5 5.5 0 0 0 7 0M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z"
                        />
                      </svg>
                    }
                    direction="horizontal"
                    iconSize={28}
                    gap="lg"
                    className="text-[15px]"
                  />
                </div>
              )}
            </li>
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default NavBar;
