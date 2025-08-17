"use client";

import dynamic from "next/dynamic";

import PatchUserModal from "@/components/profile/patch-user-modal";

// 동적 임포트를 통한 코드 분할
const ListBoxSection = dynamic(
  () => import("@/components/profile/list-box-section"),
  {
    ssr: false,
    loading: () => (
      <div className="animate-pulse bg-gray-200 rounded h-32"></div>
    ),
  }
);

const ProfileTicketItem = dynamic(
  () => import("@/components/profile/profile-ticket-item"),
  {
    ssr: false,
    loading: () => (
      <div className="animate-pulse bg-gray-200 rounded h-64"></div>
    ),
  }
);

const TicketListSection = dynamic(
  () => import("@/components/ticket/ticket-list-section"),
  {
    ssr: false,
    loading: () => (
      <div className="animate-pulse bg-gray-200 rounded h-32"></div>
    ),
  }
);

const StatusSection = dynamic(
  () => import("@/components/profile/status-section"),
  {
    ssr: false,
    loading: () => (
      <div className="animate-pulse bg-gray-200 rounded h-16"></div>
    ),
  }
);

const NotificationList = dynamic(
  () => import("@/components/organisms/notification-list"),
  {
    ssr: false,
    loading: () => (
      <div className="animate-pulse bg-gray-200 rounded h-32"></div>
    ),
  }
);

const ChannelList = dynamic(
  () => import("@/components/organisms/channel-list"),
  {
    ssr: false,
    loading: () => (
      <div className="animate-pulse bg-gray-200 rounded h-32"></div>
    ),
  }
);

const MomentList = dynamic(() => import("@/components/organisms/moment-list"), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-gray-200 rounded h-32"></div>,
});

const TicketBookSection = dynamic(
  () => import("@/components/ticket/ticket-book-section"),
  {
    ssr: false,
    loading: () => (
      <div className="animate-pulse bg-gray-200 rounded h-32"></div>
    ),
  }
);

const MomentDetailModal = dynamic(
  () => import("@/components/moment/moment-detail-modal"),
  {
    ssr: false,
  }
);
import { useSearchParams } from "next/navigation";
import { useState, useMemo, useCallback, useEffect } from "react";
import { memo } from "react";
import { UserSubscription } from "@/stores/programStore";
import { getUserMoments } from "@/api/moments";
import { getUserId } from "@/stores/userStore";
import { getNotification } from "@/api/notifications";
import { devError } from "@/utils/logger";
import {
  NotificationListItem,
  ReadMomentResponse,
} from "@/types";
import { getProgramList, getProgramDetail as getProgramDetailApi } from "@/api/programs";

type SectionType =
  | "ticket"
  | "ticketbook"
  | "notification"
  | "participation"
  | "moment";

type OptionType = "notification" | "participation" | "moment" | "ticketbook";

// 로딩 컴포넌트를 메모이제이션
const LoadingSpinner = memo(() => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="text-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto mb-4"></div>
      <p className="text-gray-600">로딩 중...</p>
    </div>
  </div>
));
LoadingSpinner.displayName = "LoadingSpinner";

// 동적 임포트된 컴포넌트들은 이미 최적화되어 있으므로 별도 메모이제이션 불필요

export default function Profile() {
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");
  const [currentSection, setCurrentSection] = useState<SectionType>("ticket");
  const [isLoading, setIsLoading] = useState(false);

  // 데스크톱 옵션 선택 상태 관리
  const [activeOption, setActiveOption] = useState<OptionType>("ticketbook");
  const [moments, setMoments] = useState<ReadMomentResponse[]>([]);
  const [notifications, setNotifications] = useState<NotificationListItem[]>(
    []
  );
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [userSubscriptions, setUserSubscriptions] = useState<
    UserSubscription[]
  >([]);

  const isOwnProfile = useMemo(
    () => !userId || userId === getUserId(),
    [userId]
  );

  const [profileRefreshKey, setProfileRefreshKey] = useState(0);
  const handleProfileUpdated = () => setProfileRefreshKey((k) => k + 1);

  // 데이터 로딩 함수들
  const fetchNotifications = useCallback(async () => {
    if (!isOwnProfile) return;
    try {
      setNotificationsLoading(true);
      const response = await getNotification();
      if (response?.data && Array.isArray(response.data)) {
        setNotifications(response.data);
      } else if (
        (response as any)?.data?.content &&
        Array.isArray((response as any).data.content)
      ) {
        setNotifications((response as any).data.content);
      } else {
        setNotifications([]);
      }
    } catch (err) {
      devError("알림 목록 조회 실패:", err);
      setNotifications([]);
    } finally {
      setNotificationsLoading(false);
    }
  }, [isOwnProfile]);

  const fetchMomentsData = useCallback(async (targetUserId: string) => {
    try {
      const moments = await getUserMoments(Number(targetUserId));
      console.log("Profile page fetchMomentsData - raw moments:", moments);
      
      setMoments(
        (moments as any).map((moment: any) => {
          const { imageUrls, ...momentWithoutImageUrls } = moment;
          
          return {
            ...momentWithoutImageUrls,
            momentId: moment.id,
            // imageUrls 배열에서 첫 번째 이미지만 가져오기
            imageUrl: imageUrls && imageUrls.length > 0 
              ? imageUrls[0] 
              : undefined,
          };
        }) as ReadMomentResponse[]
      );
    } catch (err) {
      devError("모먼트 로드 실패:", err);
      setMoments([]);
    }
  }, []);

  const fetchParticipationData = useCallback(async (targetUserId: string) => {
    try {
      setIsLoading(true);
      
      // ListBoxSection과 동일한 방식으로 getProgramList API 사용
      const res = await getProgramList({
        userId: Number(targetUserId),
        page: 0,
        size: 20,
        onlyActive: false,
      });
      
      if (!res.success || !res.data) {
        setUserSubscriptions([]);
        return;
      }
      
      const subscriptionsList = res.data.content;
      const userSubscriptions: UserSubscription[] = [];
      
      // 각 프로그램의 상세 정보 가져오기
      for (const program of subscriptionsList) {
        try {
          const detailRes = await getProgramDetailApi(program.id);
          if (detailRes.success && detailRes.data) {
            userSubscriptions.push({
              id: program.id,
              programGroupId: program.programGroupId,
              programGroupName: program.programGroupName,
              hallKopisId: detailRes.data.programDto.hallKopisId,
              hallName: program.hallName,
              name: program.name,
              startDate: detailRes.data.programDto.startDate,
              endDate: detailRes.data.programDto.endDate,
              runtime: detailRes.data.programDto.runtime,
              ageLimit: program.ageLimit,
              posterUrl: detailRes.data.programDto.posterUrl,
              thumbnailUrl: detailRes.data.programDto.thumbnailUrl ?? program.thumbnailUrl,
              optimizedThumbnailUrl: undefined,
              artists: detailRes.data.artists,
              infoImages: detailRes.data.infoImages,
            });
          }
        } catch {
          // 상세 정보를 못 가져와도 기본 정보라도 저장
          const basicSubscription: UserSubscription = {
            id: program.id,
            programGroupId: program.programGroupId,
            programGroupName: program.programGroupName,
            hallKopisId: "",
            hallName: program.hallName,
            name: program.name,
            startDate: "",
            endDate: "",
            runtime: 0,
            ageLimit: program.ageLimit,
            posterUrl: program.thumbnailUrl || "",
            thumbnailUrl: program.thumbnailUrl,
            optimizedThumbnailUrl: undefined,
            artists: [],
            infoImages: { imageUrls: [] },
          };
          userSubscriptions.push(basicSubscription);
        }
      }
      
      setUserSubscriptions(userSubscriptions);
    } catch (err) {
      devError("구독 데이터 로드 실패:", err);
      setUserSubscriptions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 옵션 변경시 데이터 로딩
  useEffect(() => {
    const targetUserId = userId || getUserId();
    if (!targetUserId) return;

    switch (activeOption) {
      case "participation":
        fetchParticipationData(targetUserId);
        break;
      case "moment":
        fetchMomentsData(targetUserId);
        break;
      case "notification":
        if (isOwnProfile) {
          fetchNotifications();
        }
        break;
    }
  }, [
    activeOption,
    userId,
    isOwnProfile,
    fetchParticipationData,
    fetchMomentsData,
    fetchNotifications,
  ]);


  // 페이지 진입시 선택된 탭 초기화
  useEffect(() => {
    setActiveOption("ticketbook")
  }, [userId])

  // 데스크톱 컨텐츠 렌더링 함수
  const renderDesktopContent = useMemo(() => {
    switch (activeOption) {
      case "notification":
        return (
          <div className="h-full overflow-y-auto">
            {notificationsLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-gray-400">로딩 중</div>
              </div>
            ) : notifications && notifications.length > 0 ? (
              <NotificationList
                notifications={notifications}
                onNotificationUpdate={fetchNotifications}
                direction="vertical"
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-gray-400">알림이 없습니다.</div>
              </div>
            )}
          </div>
        );

      case "participation":
        return (
          <div className="h-full overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-gray-400">로딩 중</div>
              </div>
            ) : userSubscriptions && userSubscriptions.length > 0 ? (
              <ChannelList
                subscribes={userSubscriptions}
                direction="horizontal"
                isCreateButtonable={!userId || userId === getUserId()}
                enableNavigation={true}
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-gray-400">구독한 프로그램이 없습니다.</div>
              </div>
            )}
          </div>
        );

      case "moment":
        return (
          <div className="h-full overflow-y-auto">
            <div className="flex flex-col space-y-3 w-full">
              <MomentList moments={moments} />
            </div>
          </div>
        );

      case "ticketbook":
        return (
          <div className="h-full overflow-y-auto">
            <TicketBookSection
              onParticipationClick={() => setActiveOption("participation")}
            />
          </div>
        );

      default:
        return (
          <div className="h-full flex items-center justify-center text-gray-400">
            선택된 옵션이 없습니다.
          </div>
        );
    }
  }, [
    activeOption,
    notificationsLoading,
    notifications,
    fetchNotifications,
    isLoading,
    userSubscriptions,
    userId,
    moments,
  ]);

  const sections: SectionType[] = useMemo(
    () => ["ticket", "ticketbook", "notification", "participation", "moment"],
    []
  );

  // 화살표 버튼 네비게이션 핸들러를 메모이제이션
  const handlePrevSection = useMemo(
    () => () => {
      const currentIndex = sections.indexOf(currentSection);
      if (currentIndex > 0) {
        setCurrentSection(sections[currentIndex - 1]);
      }
    },
    [currentSection, sections]
  );

  const handleNextSection = useMemo(
    () => () => {
      const currentIndex = sections.indexOf(currentSection);
      if (currentIndex < sections.length - 1) {
        setCurrentSection(sections[currentIndex + 1]);
      }
    },
    [currentSection, sections]
  );

  // 섹션별 컨텐츠 렌더링을 메모이제이션하고 지연 로딩 적용
  const renderMobileSection = useMemo(() => {
    switch (currentSection) {
      case "ticket":
        return (
          <div className="flex items-center justify-center h-full ">
            <ProfileTicketItem userId={userId as string} />
          </div>
        );
      case "ticketbook":
        return (
          <div className="h-full overflow-auto">
            <TicketListSection userId={userId as string} />
          </div>
        );
      case "notification":
      case "participation":
      case "moment":
        return (
          <div className="h-full p-4">
            <ListBoxSection
              className="h-full"
              initialActiveOption={
                currentSection === "notification"
                  ? "notification"
                  : currentSection === "participation"
                  ? "participation"
                  : "moment"
              }
              hideStatusSection={true}
            />
          </div>
        );
      default:
        return null;
    }
  }, [currentSection, userId]);

  // 섹션 이름 한글화를 메모이제이션
  const getSectionName = useMemo(
    () => (section: SectionType) => {
      switch (section) {
        case "ticket":
          return "프로필 티켓";
        case "ticketbook":
          return "티켓북";
        case "notification":
          return "알림";
        case "participation":
          return "구독";
        case "moment":
          return "모먼트";
        default:
          return "";
      }
    },
    []
  );

  // userId가 없으면 로그인 페이지로 리다이렉트하거나 에러 메시지 표시
  if (!userId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            사용자 ID가 필요합니다
          </h1>
          <p className="text-gray-600">올바른 링크를 통해 접근해주세요.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden">
      {/* 모바일: 스와이프 레이아웃 */}
      <div className="lg:hidden h-full flex flex-col">
        {/* 상단 여백 (navbar 때문에) */}
        <div className="flex-shrink-0 h-16"></div>

        {/* 메인 컨텐츠 영역 */}
        <div className="flex-1 overflow-hidden relative">
          {/* 왼쪽 화살표 버튼 */}
          <button
            onClick={handlePrevSection}
            disabled={sections.indexOf(currentSection) === 0}
            className={`fixed left-2 top-1/2 transform -translate-y-1/2 z-50 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center transition-all ${
              sections.indexOf(currentSection) === 0
                ? "opacity-30 cursor-not-allowed"
                : "opacity-80 hover:opacity-100 active:scale-95"
            }`}
          >
            <svg
              className="w-5 h-5 text-gray-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          {/* 오른쪽 화살표 버튼 */}
          <button
            onClick={handleNextSection}
            disabled={sections.indexOf(currentSection) === sections.length - 1}
            className={`fixed right-2 top-1/2 transform -translate-y-1/2 z-50 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center transition-all ${
              sections.indexOf(currentSection) === sections.length - 1
                ? "opacity-30 cursor-not-allowed"
                : "opacity-80 hover:opacity-100 active:scale-95"
            }`}
          >
            <svg
              className="w-5 h-5 text-gray-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>

          {/* 컨텐츠 */}
          <div className="w-full h-full">{renderMobileSection}</div>
        </div>

        {/* 하단 네비게이션 */}
        <div className="flex-shrink-0 bg-white ">
          {/* 섹션 인디케이터 */}
          <div className="flex justify-center py-2">
            <div className="flex space-x-2">
              {sections.map((section) => (
                <button
                  key={section}
                  onClick={() => setCurrentSection(section)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    section === currentSection ? "bg-orange-500" : "bg-gray-300"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* 현재 섹션 정보 */}
          <div className="flex justify-center py-3">
            <h1 className="text-lg font-bold text-gray-800">
              {getSectionName(currentSection)}
            </h1>
          </div>

          {/* 섹션 네비게이션 버튼 */}
          <div className="flex justify-around py-2">
            {sections.map((section) => (
              <button
                key={section}
                onClick={() => setCurrentSection(section)}
                className={`flex flex-col items-center px-3 py-2 rounded-lg transition-colors ${
                  section === currentSection
                    ? "text-orange-500 bg-orange-50"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                <span className="text-xs font-medium">
                  {getSectionName(section)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 데스크톱: 3영역 레이아웃 */}
      <div className="hidden lg:flex h-full w-full">
        {/* 왼쪽 영역 - ProfileTicket */}
        <div className="min-w-[280px] w-[280px] xl:w-[320px] 2xl:w-[360px] h-full flex items-center justify-center p-4">
          <ProfileTicketItem key={profileRefreshKey} userId={userId} />
        </div>

        {/* 오른쪽 영역 - 탭 박스와 탭 내용 */}
        <div className="flex-1 h-full flex flex-col p-4 pl-0">
          {/* 탭 박스 - 상단 고정 */}
          <div className="flex-shrink-0 h-16 flex items-center px-4 bg-white rounded-t-lg">
            <StatusSection
              onNotificationClick={() => setActiveOption("notification")}
              onParticipationClick={() => setActiveOption("participation")}
              onMomentClick={() => setActiveOption("moment")}
              onTicketBookClick={() => setActiveOption("ticketbook")}
              activeOption={activeOption}
              onActiveChange={setActiveOption}
              isOwnProfile={isOwnProfile}
            />
          </div>

          {/* 탭 내용 - 나머지 공간 차지하며 내부 스크롤 */}
          <div className="flex-1 overflow-hidden bg-white rounded-b-lg  ">
            <div className="h-full p-4">
              <div className="w-full h-full">{renderDesktopContent}</div>
            </div>
          </div>
        </div>
      </div>

      <PatchUserModal onProfileUpdate={handleProfileUpdated} />
      <MomentDetailModal />
    </div>
  );
}
