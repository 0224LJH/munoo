"use client";
import BoxedButton from "@/components/atoms/boxed-button";
import styled from "styled-components";
import MomentList from "@/components/organisms/moment-list";
import ChannelSection from "@/components/feed/channel-section";
import OptionSelection from "@/components/organisms/option-selection";
import ProgramDetailModal from "../organisms/program-detail-modal";
import MomentDetailModal from "../moment/moment-detail-modal";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { ProgramSummaryDto, ReadMomentResponse, MomentDto } from "@/types";
import { UserSubscription } from "@/stores/programStore";
import SearchBar from "../organisms/searchbar";
import { useNewMomentStore } from "@/stores/modalStore";
import NewMomentModal from "../organisms/new-moment-modal";
import { useMomentStore } from "@/stores/momentStore";
import { getUserId } from "@/stores/userStore";
import { devError, devLog } from "@/utils/logger";
import { getMomentList, searchMoments } from "@/api/moments";
import Loading from "@/app/loading";

const Wrapper = styled.div`
  display: flex;
  flex-direction: row;
  width: calc(100vw - 200px);
  height: 100%;

  /* 모바일 반응형 */
  @media (max-width: 768px) {
    width: 100vw;
    flex-direction: column;
  }
`;

const FeedSection = styled.div`
  display: flex;
  flex-direction: column;
  flex: 8;
  align-items: center;
  justify-content: start;
  min-width: 0; /* flex item이 부모 컨테이너를 넘어가지 않도록 */

  /* 모바일 반응형 */
  @media (max-width: 768px) {
    flex: 1;
    width: 100%;
  }
`;

const FeedNav = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  justify-content: center;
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
  userSubscribes,
  onProgramSelect,
  isInactiveProgram = false,
  hasAnySubscriptions = true,
  hasActiveSubscriptions = true,
  hasOnlyExpiredSubscriptions = false,
}: {
  programId: number;
  userSubscribes?: UserSubscription[] | ProgramSummaryDto[];
  onProgramSelect?: (programId: number) => void;
  isInactiveProgram?: boolean;
  hasAnySubscriptions?: boolean;
  hasActiveSubscriptions?: boolean;
  hasOnlyExpiredSubscriptions?: boolean;
}) {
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
  const [activeMomentType, setActiveMomentType] = useState("ALL");
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMorePages, setHasMorePages] = useState(true);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [query, setQuery] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState<ReadMomentResponse[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const { open } = useNewMomentStore();

  // Store에서 모먼트 데이터 가져오기
  const {
    loadingStates,
    errorStates,
    fetchAllMoments,
    fetchMoments,
    momentsByProgram,
    lastPageStates,
  } = useMomentStore();

  const subscribes = userSubscribes;
  const userId = getUserId();

  // 현재 프로그램의 로딩 상태
  const isLoadingMoments = loadingStates[programId] || false;
  const errorMessage = errorStates[programId];
  const isLastPage = lastPageStates[programId] || false;

  // momentStore의 momentsByProgram을 우선 사용
  const storeMoments = momentsByProgram[programId] || [];

  // 실제 API 데이터를 저장할 state (store에 없을 때만 사용)
  const [localMoments, setLocalMoments] = useState<ReadMomentResponse[]>([]);
  // const [currentPage, setCurrentPage] = useState(1);
  // const [hasMorePages, setHasMorePages] = useState(true);

  // store에 데이터가 있으면 사용, 없으면 로컬 상태 사용
  const moments = storeMoments.length > 0 ? storeMoments : localMoments;

  // 컴포넌트 마운트 시 모먼트 데이터 로드
  useEffect(() => {
    const loadMoments = async () => {
      if (userId && programId) {
        try {
          // 페이지 초기화
          setCurrentPage(1);
          setHasMorePages(true);

          // momentStore의 fetchMoments 사용
          await fetchMoments({
            programId,
            userId: Number(userId),
            page: 1,
            momentType:
              activeMomentType === "ALL"
                ? undefined
                : (activeMomentType as "INFO" | "QUESTION" | "FREE"),
          });
        } catch (error) {
          devError("모먼트 로드 실패:", error);
        }
      }
    };

    loadMoments();

    // 모먼트 생성/삭제 이벤트 리스너
    const handleMomentCreated = (event: CustomEvent) => {
      if (event.detail.programId === programId) {
        devLog("모먼트 생성 이벤트 감지, 피드 새로고침");
        loadMoments();
      }
    };

    const handleMomentDeleted = (event: CustomEvent) => {
      if (event.detail.programId === programId) {
        devLog("모먼트 삭제 이벤트 감지, 피드 새로고침");
        loadMoments();
      }
    };

    // 이벤트 리스너 등록
    window.addEventListener(
      "momentCreated",
      handleMomentCreated as EventListener
    );
    window.addEventListener(
      "momentDeleted",
      handleMomentDeleted as EventListener
    );

    return () => {
      window.removeEventListener(
        "momentCreated",
        handleMomentCreated as EventListener
      );
      window.removeEventListener(
        "momentDeleted",
        handleMomentDeleted as EventListener
      );
    };
  }, [programId, userId, activeMomentType, fetchMoments]);

  // momentStore의 momentsByProgram 변경 시 로컬 상태 업데이트 (캐시 무시)
  // useEffect(() => {
  //   if (programId && momentsByProgram[programId]) {
  //     setMoments(momentsByProgram[programId]);
  //   } else {
  //     setMoments([]);
  //   }
  // }, [momentsByProgram, programId]);

  // 필터링 - 검색 모드일 때는 searchResults 사용, 아니면 moments 사용
  const currentMoments = isSearchMode ? searchResults : moments;

  const filteredMoments = currentMoments.filter(
    (moment: ReadMomentResponse) => {
      const momentTypeMatch =
        activeMomentType === "ALL" ||
        (activeMomentType === "INFO" && moment.momentType === "INFO") ||
        (activeMomentType === "QUESTION" && moment.momentType === "QUESTION") ||
        (activeMomentType === "FREE" && moment.momentType === "FREE");

      return momentTypeMatch;
    }
  );

  // 현재 표시할 모먼트들 (모든 모먼트 표시)
  const displayedMoments = filteredMoments;

  const momentTypeTabs = [
    {
      label: "전체",
      value: "ALL",
    },
    {
      label: "정보",
      value: "INFO",
    },
    {
      label: "질문",
      value: "QUESTION",
    },
    {
      label: "자유",
      value: "FREE",
    },
  ];

  const handleTabChange = (tabValue: string) => {
    setActiveMomentType(tabValue);
    setCurrentPage(1); // 페이지 초기화
    setHasMorePages(true); // 더 많은 페이지가 있을 수 있음

    // 검색 모드가 아닐 때만 스크롤 위치 초기화
    if (!isSearchMode && containerRef.current) {
      containerRef.current.scrollTop = 0;
    }

    // 진행 중인 타임아웃 정리
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = null;
    }
  };

  const handleOpenNewMoment = () => {
    open({ programId });
  };

  const handleSearch = async () => {
    if (!query.trim()) {
      // 검색어가 없으면 검색 모드 해제
      setIsSearchMode(false);
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    setIsSearchMode(true);
    setSearchTerm(query);

    try {
      const result = await searchMoments(query);
      devLog("searchMoments result", result);

      if (result.success && result.data) {
        // SearchMomentResponse[]를 ReadMomentResponse[]로 변환
        const searchData = Array.isArray(result.data)
          ? result.data
          : [result.data];
        const convertedResults: ReadMomentResponse[] = searchData.map(
          (item: any) => ({
            momentId: item.momentId,
            title: item.title,
            content: item.content,
            imageUrl: item.imageUrl,
            momentType: item.momentType,
            liked: false, // 검색 결과에는 기본값 설정
            likeCount: 0,
            commentCount: 0,
          })
        );
        setSearchResults(convertedResults);
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      devError("검색 실패:", error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // 검색어 초기화 시 검색 모드 해제
  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setQuery(newQuery);

    if (!newQuery.trim()) {
      setIsSearchMode(false);
      setSearchResults([]);
    }
  };

  // 무한 스크롤 처리 (디바운싱 적용)
  const handleScroll = useCallback(() => {
    if (!containerRef.current || isLoading || isLoadingMoments || !hasMorePages)
      return;

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;

    // 스크롤이 하단에 가까워지면 추가 로드 (100px 여유)
    if (scrollTop + clientHeight >= scrollHeight - 100) {
      // 이전 타임아웃이 있다면 클리어
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      // 디바운싱: 200ms 후에 로딩 시작
      scrollTimeoutRef.current = setTimeout(async () => {
        setIsLoading(true);

        try {
          const nextPage = currentPage + 1;
          devLog(`무한 스크롤: 페이지 ${nextPage} 로드 시작`);

          // momentStore의 fetchMoments 사용 (자동으로 다음 페이지들도 불러옴)
          await fetchMoments({
            programId,
            userId: Number(userId),
            page: nextPage,
            momentType:
              activeMomentType === "ALL"
                ? undefined
                : (activeMomentType as "INFO" | "QUESTION" | "FREE"),
          });

          // 페이지 증가
          setCurrentPage(nextPage);
        } catch (error) {
          devError("추가 모먼트 로드 실패:", error);
          setHasMorePages(false); // 에러 발생 시 더 이상 로드하지 않음
        } finally {
          setIsLoading(false);
        }
      }, 200);
    }
  }, [
    isLoading,
    isLoadingMoments,
    hasMorePages,
    currentPage,
    programId,
    userId,
    activeMomentType,
    fetchMoments,
  ]);

  // 스크롤 위치 보존을 위한 useEffect
  // useEffect(() => {
  //   if (containerRef.current && lastScrollPosition > 0 && !isLoading) {
  //     // 약간의 지연을 두어 DOM 업데이트 후 스크롤 위치 복원
  //     const timer = setTimeout(() => {
  //       if (containerRef.current) {
  //         containerRef.current.scrollTop = lastScrollPosition;
  //       }
  //     }, 100);

  //     return () => clearTimeout(timer);
  //   }
  // }, [moments, lastScrollPosition, isLoading]);

  // lastPageStates 변경 시 hasMorePages 업데이트
  useEffect(() => {
    setHasMorePages(!isLastPage);
  }, [isLastPage]);

  // 스크롤 이벤트 리스너 등록
  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
      return () => {
        container.removeEventListener("scroll", handleScroll);
        // 타임아웃 정리
        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }
      };
    }
  }, [handleScroll]);

  return (
    <Wrapper>
      {/* 모바일에서는 ChannelSection 숨김 */}
      {!isMobile && (
        <ChannelSection
          programId={programId}
          userSubscribes={subscribes}
          onProgramSelect={onProgramSelect}
          isInactiveProgram={isInactiveProgram}
        />
      )}

      <FeedSection>
        {programId !== 0 && (
          <FeedNav>
            <div className="flex flex-auto justify-center">
              <OptionSelection
                tabs={momentTypeTabs}
                activeTab={activeMomentType}
                onTabChange={handleTabChange}
                className=""
              />
            </div>
            {/* NewMomentButton - 비활성화된 프로그램에서는 숨김 */}
            {!isInactiveProgram && (
              <BoxedButton
                variant="filled"
                color="orange"
                size="sm"
                onClick={handleOpenNewMoment}
                className="outline-orange-700"
              >
                <div>새 모먼트 작성</div>
              </BoxedButton>
            )}
          </FeedNav>
        )}
        <>
          {isMobile && (
            <SearchBar
              value={query}
              onChange={handleQueryChange}
              onSearch={handleSearch}
              placeholder="검색어를 입력하세요"
              className="mb-2 max-w-[75vw]"
            />
          )}
        </>
        <ContentArea
          ref={containerRef}
          className={`bg-gray-50 ${isMobile ? "overflow-y-auto" : ""}`}
        >
          {/* 프로그램이 선택되지 않은 경우 */}
          {programId === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <div className="bg-white rounded-lg p-8 shadow-sm border max-w-md">
                <h2 className="text-xl font-semibold text-gray-800 mb-3">
                  {hasAnySubscriptions
                    ? "프로그램을 선택해주세요"
                    : "구독한 프로그램이 없습니다"}
                </h2>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  {hasAnySubscriptions
                    ? "왼쪽에서 구독한 프로그램을 선택하여 모먼트를 확인해보세요."
                    : "관심 있는 프로그램을 구독하고 모먼트를 확인해보세요."}
                </p>
              </div>
            </div>
          )}

          {/* 구독 상태 메시지 - programId가 0이 아닌데 구독이 없는 경우는 구독 취소된 경우 */}
          {programId !== 0 && !hasAnySubscriptions && (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <div className="bg-white rounded-lg p-8 shadow-sm border max-w-md">
                <h2 className="text-xl font-semibold text-gray-800 mb-3">
                  구독이 취소된 프로그램입니다
                </h2>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  이 프로그램의 구독이 취소되었습니다.
                  <br />
                  다른 구독한 프로그램을 선택하거나 새로운 프로그램을
                  구독해보세요.
                </p>
                <div className="flex flex-col gap-3">
                  <BoxedButton
                    variant="filled"
                    color="orange"
                    size="md"
                    onClick={() => (window.location.href = "/home")}
                    className="w-full"
                  >
                    홈에서 탐색하기
                  </BoxedButton>
                  <BoxedButton
                    variant="outline"
                    color="gray"
                    size="md"
                    onClick={() => (window.location.href = "/search")}
                    className="w-full"
                  >
                    특정 이벤트 검색하기
                  </BoxedButton>
                </div>
              </div>
            </div>
          )}

          {/* 만료된 구독만 있는 경우 */}
          {programId !== 0 && hasOnlyExpiredSubscriptions && (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <div className="bg-white rounded-lg p-8 shadow-sm border max-w-md">
                <h2 className="text-xl font-semibold text-gray-800 mb-3">
                  구독이 만료된 프로그램만 있습니다
                </h2>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  모든 구독이 만료되었습니다. 새로운 프로그램을 구독하거나 기존
                  프로그램을 다시 구독해보세요.
                </p>
                <div className="flex flex-col gap-3">
                  <BoxedButton
                    variant="filled"
                    color="orange"
                    size="md"
                    onClick={() => (window.location.href = "/home")}
                    className="w-full"
                  >
                    새로운 프로그램 탐색하기
                  </BoxedButton>
                  <BoxedButton
                    variant="outline"
                    color="gray"
                    size="md"
                    onClick={() => (window.location.href = "/search")}
                    className="w-full"
                  >
                    특정 이벤트 검색하기
                  </BoxedButton>
                </div>
              </div>
            </div>
          )}

          {/* 일반적인 모먼트 표시 */}
          {programId !== 0 &&
            hasAnySubscriptions &&
            !hasOnlyExpiredSubscriptions && (
              <>
                {isInactiveProgram && !isSearchMode && (
                  <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="text-sm text-orange-800 whitespace-pre-wrap break-words">
                      <strong>구독이 만료된 프로그램입니다.</strong> 기존
                      모먼트는 조회할 수 있지만, 새로운 모먼트를 작성할 수는
                      없습니다.
                    </div>
                  </div>
                )}

                {/* 검색 모드일 때 검색 결과 헤더 표시 */}
                {isSearchMode && (
                  <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="text-sm text-orange-600">
                      <strong>검색 결과:</strong> &ldquo;{searchTerm}&rdquo;에
                      대한 {filteredMoments.length}개의 모먼트
                      <button
                        onClick={() => {
                          setIsSearchMode(false);
                          setSearchResults([]);
                          setQuery("");
                        }}
                        className="ml-2 text-orange-600 hover:text-orange-700 underline"
                      >
                        검색 취소
                      </button>
                    </div>
                  </div>
                )}

                {/* 리스트는 항상 유지 */}
                <MomentList programId={programId} moments={displayedMoments} />

                {/* 아래에 상태 메시지들 */}
                {isSearchMode ? (
                  <>
                    {isSearching && (
                      <LoadMoreTrigger>
                        <Loading />
                      </LoadMoreTrigger>
                    )}
                    {errorMessage && (
                      <LoadMoreTrigger>오류: {errorMessage}</LoadMoreTrigger>
                    )}
                    {!hasMorePages &&
                      displayedMoments.length > 0 &&
                      !isLoading && (
                        <LoadMoreTrigger>
                          검색 결과를 모두 불러왔습니다
                        </LoadMoreTrigger>
                      )}
                    {displayedMoments.length === 0 && (
                      <LoadMoreTrigger>
                        `&ldquo;`{searchTerm}`&ldquo;`에 대한 검색 결과가
                        없습니다
                      </LoadMoreTrigger>
                    )}
                  </>
                ) : (
                  <>
                    {isLoadingMoments && (
                      <LoadMoreTrigger>
                        <Loading />
                      </LoadMoreTrigger>
                    )}
                    {errorMessage && (
                      <LoadMoreTrigger>오류: {errorMessage}</LoadMoreTrigger>
                    )}
                    {isLoading && (
                      <LoadMoreTrigger>
                        <Loading />
                      </LoadMoreTrigger>
                    )}
                    {!hasMorePages &&
                      displayedMoments.length > 0 &&
                      !isLoading && (
                        <LoadMoreTrigger>
                          모든 모먼트를 불러왔습니다
                        </LoadMoreTrigger>
                      )}
                    {displayedMoments.length === 0 && (
                      <LoadMoreTrigger>모먼트가 없습니다</LoadMoreTrigger>
                    )}
                  </>
                )}
              </>
            )}
        </ContentArea>
        {hasAnySubscriptions && !isMobile && (
          <SearchBar
            value={query}
            onChange={handleQueryChange}
            onSearch={handleSearch}
            placeholder="검색어를 입력하세요"
            className="m-4 max-w-[75vw]"
          />
        )}
      </FeedSection>

      <ProgramDetailModal />
      <NewMomentModal />
      <MomentDetailModal />
    </Wrapper>
  );
}
