import React, { Suspense, useEffect, useMemo, useState } from "react";
import FeedContent from "./feed-content";
import ChannelList from "../organisms/channel-list";
import styled from "styled-components";

import { ActiveBoxIcon, AllBoxIcon } from "../icons/icons";
import IconButton from "../atoms/icon-button";
import { getUserId } from "@/stores/userStore";
import { devError, devLog } from "@/utils/logger";
import { useProgramStore, UserSubscription } from "@/stores/programStore";
import LoginOverlay from "../atoms/login-overlay";
import Loading from "@/app/loading";
import MobileNotAllowedOverlay from "../organisms/mobile-not-allowed-overlay";

const ChannelListWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: "144px";
  background-color: white;
  transition: min-width 0.3s ease;
  overflow-y: auto;

  /* 스크롤바 스타일 적용 */
  scrollbar-width: thin;
  scrollbar-color: #d1d5db #f3f4f6;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: #f3f4f6;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: #d1d5db;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: #9ca3af;
  }

  /* 호버 시에만 스크롤바 표시 */
  &:hover {
    &::-webkit-scrollbar-thumb {
      background: #9ca3af;
    }
  }

  /* 모바일 반응형 */
  @media (max-width: 768px) {
    flex-direction: row;
    min-width: auto;
    width: 100%;
    height: auto;
    max-height: 80px;
    overflow-x: auto;
    overflow-y: hidden;
    padding: 0.5rem;
  }
`;

const FeedNavTab: React.FC<{
  userId: number;
  initialProgramId: number | null;
}> = ({ userId, initialProgramId }) => {
  const [mounted, setMounted] = useState(false);

  // programStore에서 데이터 가져오기
  const {
    userSubscriptions,
    isLoading,
    error,
    getUserSubscriptions,
    selectedProgramId,
    setSelectedProgramId,
  } = useProgramStore();

  // 로그인 상태 확인
  const isLoggedIn = !!userId;

  // 활성 구독만 필터링 (종료일이 현재보다 이후인 것)
  const activeSubscriptions = useMemo(() => {
    const now = new Date();
    // endDate가 오늘 날짜 기준 14일(2주) 이상 지난 경우는 필터링됨
    return userSubscriptions.filter((subscription) => {
      const endDate = new Date(subscription.endDate);
      // endDate가 now보다 14일(2주) 이상 이전이면 false
      const diffDays =
        (endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return diffDays > 0; // -14
    });
  }, [userSubscriptions]);

  // 구독 상태 확인
  const hasAnySubscriptions = userSubscriptions.length > 0;
  const hasActiveSubscriptions = activeSubscriptions.length > 0;
  const hasOnlyExpiredSubscriptions =
    hasAnySubscriptions && !hasActiveSubscriptions;

  // 활성/비활성화 구독 토글 상태 (localStorage에서 복원)
  const [showAllSubscriptions, setShowAllSubscriptions] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("showAllSubscriptions");
      return saved ? JSON.parse(saved) : true;
    }
    return true;
  });

  // 모바일 감지
  const [isMobile, setIsMobile] = useState(false);

  // 화면 크기 감지
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkIsMobile();
    window.addEventListener("resize", checkIsMobile);

    return () => window.removeEventListener("resize", checkIsMobile);
  }, []);

  // 현재 표시할 구독 목록
  const currentSubscriptions = useMemo(() => {
    return isMobile
      ? activeSubscriptions
      : showAllSubscriptions
      ? userSubscriptions
      : activeSubscriptions;
  }, [isMobile, showAllSubscriptions, userSubscriptions, activeSubscriptions]);

  // 클라이언트 사이드 마운트 확인
  useEffect(() => {
    setMounted(true);
  }, []);

  // 데이터 로딩 - 로그인한 경우에만
  useEffect(() => {
    if (!mounted || !isLoggedIn) return;

    const currentUserId = getUserId();
    devLog("현재 사용자 ID:", currentUserId);

    if (currentUserId) {
      getUserSubscriptions();
    } else {
      devError("사용자 ID를 찾을 수 없습니다.");
    }
  }, [mounted, getUserSubscriptions, isLoggedIn]);

  // 선택 로직 (initialProgramId > selectedProgramId 유지 여부 > fallback)
  useEffect(() => {
    if (!hasAnySubscriptions) return;

    // 1. initialProgramId 우선
    if (initialProgramId) {
      const inCurrent = currentSubscriptions.some(
        (sub) => sub.id === initialProgramId
      );
      const inUser = userSubscriptions.some(
        (sub) => sub.id === initialProgramId
      );
      if (inCurrent || inUser) {
        setSelectedProgramId(initialProgramId);
        return;
      }
    }

    // 2. 기존 선택 유지 여부
    if (selectedProgramId) {
      const inCurrent = currentSubscriptions.some(
        (sub) => sub.id === selectedProgramId
      );
      const inUser = userSubscriptions.some(
        (sub) => sub.id === selectedProgramId
      );
      if (inCurrent || inUser) return;
    }

    // 3. fallback: 현재 보기 목록의 첫 번째 → 전체 목록 첫 번째 → 0
    if (currentSubscriptions.length > 0) {
      setSelectedProgramId(currentSubscriptions[0].id);
    } else if (!showAllSubscriptions && userSubscriptions.length > 0) {
      setShowAllSubscriptions(true);
      setSelectedProgramId(userSubscriptions[0].id);
    } else {
      setSelectedProgramId(0);
    }
  }, [
    initialProgramId,
    selectedProgramId,
    currentSubscriptions,
    userSubscriptions,
    hasAnySubscriptions,
    showAllSubscriptions,
    setSelectedProgramId,
  ]);

  // 프로그램 선택
  const handleProgramSelect = (programId: number) => {
    setSelectedProgramId(programId);
  };

  // 구독 토글
  const handleToggleSubscriptions = () => {
    const newShowAll = !showAllSubscriptions;
    setShowAllSubscriptions(newShowAll);
    localStorage.setItem("showAllSubscriptions", JSON.stringify(newShowAll));

    if (!newShowAll && activeSubscriptions.length > 0) {
      const isCurrentActive = activeSubscriptions.some(
        (sub) => sub.id === selectedProgramId
      );
      if (!isCurrentActive) {
        setSelectedProgramId(activeSubscriptions[0].id);
      }
    }
  };

  // 선택된 프로그램이 비활성화되었는지 확인하는 함수
  const isSelectedProgramInactive = () => {
    if (!selectedProgramId || selectedProgramId === 0) return false;
    return !activeSubscriptions.some((sub) => sub.id === selectedProgramId);
  };

  // 서버 사이드에서는 아무것도 렌더링하지 않음
  if (!mounted) {
    return null;
  }

  // 로그인하지 않은 경우에도 기본 UI는 표시하되 로그인 오버레이 추가

  // 로딩 중이면 로딩 표시 (로그인한 경우에만)
  if (isLoggedIn && isLoading) {
    return <div></div>;
  }

  // 에러가 있으면 에러 메시지 표시 (로그인한 경우에만)
  if (isLoggedIn && error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-red-500">에러: {error}</div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div
        className={`flex w-full h-[calc(100vh-1rem)] justify-between relative ${
          isMobile ? "flex-col" : "flex-row"
        }`}
      >
        {/* Navigation Rail */}
        <Suspense fallback={<div>...</div>}>
          <ChannelListWrapper className="border-r border-gray-100">
            <div
              className={`flex-1 overflow-y-auto flex ${
                isMobile ? "flex-row" : "flex-col"
              } justify-end`}
            >
              <ChannelList
                subscribes={currentSubscriptions}
                direction={isMobile ? "horizontal" : "vertical"}
                selectedProgramId={selectedProgramId || undefined}
                onProgramSelect={handleProgramSelect}
              />
            </div>
            {/* 구독 토글 Button - 구독이 있을 때 표시 (모바일에서는 숨김) */}
            {hasAnySubscriptions && !isMobile && (
              <div className="m-2 flex-shrink-0 relative group">
                <IconButton
                  icon={
                    showAllSubscriptions ? <ActiveBoxIcon /> : <AllBoxIcon />
                  }
                  size="md"
                  color="orange"
                  onClick={handleToggleSubscriptions}
                />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {showAllSubscriptions
                    ? hasActiveSubscriptions
                      ? "활성 구독만 보기"
                      : "구독 목록 숨기기"
                    : "전체 구독 보기"}
                </div>
              </div>
            )}
          </ChannelListWrapper>
        </Suspense>

        {/* Main Content Area */}
        <Suspense fallback={<Loading />}>
          <div
            className={`flex ${
              isMobile ? "flex-1" : "flex-8"
            } p-1 rounded-lg relative`}
          >
            <FeedContent
              programId={selectedProgramId || 0}
              userSubscribes={currentSubscriptions}
              onProgramSelect={handleProgramSelect}
              isInactiveProgram={isSelectedProgramInactive()}
              hasAnySubscriptions={hasAnySubscriptions}
              hasActiveSubscriptions={hasActiveSubscriptions}
              hasOnlyExpiredSubscriptions={hasOnlyExpiredSubscriptions}
            />
          </div>
        </Suspense>
      </div>

      {/* 로그인 오버레이 - 로그인하지 않은 경우 */}
      {!isLoggedIn && (
        <LoginOverlay message="로그인하여 구독한 프로그램의 모먼트를 확인하세요." />
      )}
      {isMobile && <MobileNotAllowedOverlay />}
    </div>
  );
};

export default FeedNavTab;
