import styled from "styled-components";
import MomentList from "@/components/organisms/moment-list";
import PosterList from "@/components/feed/poster-list";
import OptionSelection from "@/components/organisms/option-selection";
import ProgramDetailModal from "@/components/organisms/program-detail-modal";
import { useState, useEffect, useRef, useCallback } from "react";
import { mockMoments } from "@/data/mock-moments-data";
import { mockPrograms } from "@/data/mock-program-data";
import { subscribes } from "@/data/mock-user-data";
import { Subscribe } from "@/types/common";
import SearchBar from "../organisms/searchbar";
import LinkButton from "../atoms/link-button";

const Wrapper = styled.div`
  display: flex;
  flex-direction: row;
  width: 80vw;
  height: 100%;
  overflow-y: hidden;
`;

const ChannelSection = styled.div`
  display: flex;
  flex-direction: row;
  flex: 3;
  /* align-items: center;
  justify-content: center; */
  height: 100%;
  margin-right: 1rem;
`;

const ChannelPoster = styled.div`
  display: flex;
  flex-direction: column;
  flex: 3;
  /* align-items: center; */
  align-items: center;
  justify-content: center;
  overflow-y: scroll;
  &::-webkit-scrollbar {
    display: none;
  }
`;

const FeedSection = styled.div`
  display: flex;
  flex-direction: column;
  flex: 8;
  align-items: center;
  justify-content: start;
`;

const FeedNav = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const ContentArea = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  flex: 1;
  height: calc(100vh - 300px);
  overflow-y: auto;
  overflow-x: hidden;
  padding: 1rem;
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }
  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 3px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: #a8a8a8;
  }
`;

const LoadMoreTrigger = styled.div`
  width: 100%;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  font-size: 14px;
  margin: 1rem 0;
`;

export default function FeedContent({
  programId,
  userId,
  userSubscribes,
  onProgramSelect,
}: {
  programId: number;
  userId: number;
  userSubscribes?: Subscribe[];
  onProgramSelect?: (programId: number) => void;
}) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [displayCount, setDisplayCount] = useState(4);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const program = mockPrograms.find((program) => program.id === programId);
  const isActive = subscribes.find(
    (subscribe) =>
      subscribe.programId === programId && subscribe.active === true
  );
  // 필터링된 모먼트들
  const filteredMoments = mockMoments.filter(
    (moment) =>
      moment.program_id === programId &&
      (activeCategory === "all" || moment.category === activeCategory)
  );

  // 현재 표시할 모먼트들
  const displayedMoments = filteredMoments.slice(0, displayCount);

  const categoryTabs = [
    {
      label: "전체",
      value: "all",
    },
    {
      label: "정보",
      value: "info",
    },
    {
      label: "질문",
      value: "question",
    },
    {
      label: "자유",
      value: "free",
    },
  ];

  const handleTabChange = (tabValue: string) => {
    setActiveCategory(tabValue);
    setDisplayCount(4); // 카테고리 변경 시 초기화
  };

  // 무한 스크롤 처리
  const handleScroll = useCallback(() => {
    if (!containerRef.current || isLoading) return;

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;

    // 스크롤이 하단에 가까워지면 추가 로드 (100px 여유)
    if (scrollTop + clientHeight >= scrollHeight - 100) {
      setIsLoading(true);

      // 0.5초 후에 추가 로드 (로딩 효과)
      setTimeout(() => {
        setDisplayCount((prev) => Math.min(prev + 4, filteredMoments.length));
        setIsLoading(false);
      }, 500);
    }
  }, [isLoading, filteredMoments.length]);

  // 스크롤 이벤트 리스너 등록
  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
      return () => container.removeEventListener("scroll", handleScroll);
    }
  }, [handleScroll]);

  return (
    <Wrapper>
      <ChannelSection>
        <ChannelPoster>
          <PosterList
            id={programId}
            direction="vertical"
            userSubscribes={userSubscribes}
            selectedProgramId={programId}
            onProgramSelect={onProgramSelect}
          />
        </ChannelPoster>
      </ChannelSection>

      <FeedSection>
        <FeedNav>
          <div className="flex flex-auto justify-center">
            <OptionSelection
              tabs={categoryTabs}
              activeTab={activeCategory}
              onTabChange={handleTabChange}
            />
          </div>

          {/* NewMomentButton */}
          {isActive ? (
            <LinkButton
              href={`moments/new?programId=${programId}`}
              buttonLabel="새 모먼트 작성"
              color="orange"
              variant="filled"
            />
          ) : (
            <button
              type="button"
              // 툴팁을 보여주기 위해 title 속성 사용
              title="채널 활성화 기간이 지나 새 모먼트를 작성할 수 없습니다."
              color="white"
              style={{
                background: "none",
                border: "none",
                color: "#aaa",
                cursor: "not-allowed",
                padding: 0,
                font: "inherit",
              }}
            >
              새 모먼트 작성
            </button>
          )}
        </FeedNav>

        <SearchBar
          value=""
          onChange={() => {}}
          onSearch={() => {}}
          placeholder="검색어를 입력하세요"
          className="m-4"
        />
        <ContentArea ref={containerRef}>
          <MomentList
            programId={programId}
            category={activeCategory === "all" ? undefined : activeCategory}
            moments={displayedMoments}
          />

          {isLoading && <LoadMoreTrigger>로딩 중...</LoadMoreTrigger>}

          {displayCount >= filteredMoments.length &&
            filteredMoments.length > 0 && (
              <LoadMoreTrigger>모든 모먼트를 불러왔습니다</LoadMoreTrigger>
            )}

          {filteredMoments.length === 0 && (
            <LoadMoreTrigger>모먼트가 없습니다</LoadMoreTrigger>
          )}
        </ContentArea>
      </FeedSection>

      <ProgramDetailModal />
    </Wrapper>
  );
}
