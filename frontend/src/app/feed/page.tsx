"use client";
import styled from "styled-components";
import FeedNavTab from "@/components/feed/feed-nav-tab";
import { getUserId } from "@/stores/userStore";
import { useEffect, useState } from "react";
import LoginOverlay from "@/components/atoms/login-overlay";
import { useSearchParams } from "next/navigation";
import { useProgramStore } from "@/stores/programStore";
import NotFound from "@/app/not-found";

const Wrapper = styled.div`
  display: flex;
  width: 100%;
  overflow: hidden;
  padding-top: 1rem;
`;

export default function Feed() {
  const [mounted, setMounted] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const searchParams = useSearchParams();
  const programIdFromQuery = searchParams.get("programId") || false;

  // programStore에서 구독 목록 가져오기
  const { userSubscriptions, getUserSubscriptions } = useProgramStore();

  useEffect(() => {
    setMounted(true);
    setUserId(Number(getUserId()));
  }, []);

  // 구독 목록 로드
  useEffect(() => {
    if (mounted && userId) {
      getUserSubscriptions();
    }
  }, [mounted, userId, getUserSubscriptions]);

  // 서버 사이드에서는 아무것도 렌더링하지 않음
  if (!mounted) {
    return null;
  }

  // initialProgramId가 있지만 구독 목록에 없는 경우 NotFound 렌더링
  if (
    programIdFromQuery &&
    userSubscriptions.length > 0 &&
    !userSubscriptions.some((sub) => sub.id === Number(programIdFromQuery))
  ) {
    return <NotFound />;
  }

  return (
    <Wrapper>
      <FeedNavTab
        userId={userId || 0}
        initialProgramId={
          Number(programIdFromQuery) ? Number(programIdFromQuery) : null
        }
      />
    </Wrapper>
  );
}
