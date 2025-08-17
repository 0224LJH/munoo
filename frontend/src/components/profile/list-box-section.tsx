"use client";

import { useState, useEffect, useCallback, useMemo, memo } from "react";
import NotificationList from "../organisms/notification-list";
import ChannelList from "../organisms/channel-list";
import StatusSection from "./status-section";
import TicketBookSection from "../ticket/ticket-book-section";
import { useProgramStore } from "@/stores/programStore";
import { getUserMoments } from "@/api/moments";
import { getUserId } from "@/stores/userStore";
import { NotificationListItem, ReadMomentResponse } from "@/types";
import MomentList from "../organisms/moment-list";
import MomentDetailModal from "../moment/moment-detail-modal";
import ProgramDetailModal from "../organisms/program-detail-modal";
import { useSearchParams } from "next/navigation";
import { getNotification } from "@/api/notifications";
import { devError } from "@/utils/logger";

type OptionType = "notification" | "participation" | "moment" | "ticketbook";

interface ListBoxSectionProps {
  className?: string;
  initialActiveOption?: "notification" | "participation" | "moment" | "ticketbook";
  hideStatusSection?: boolean; // StatusSection을 숨길지 여부
}

function ListBoxSection({ className, initialActiveOption, hideStatusSection }: ListBoxSectionProps) {
  const [activeOption, setActiveOption] = useState<OptionType>(initialActiveOption || "ticketbook");
  const { userSubscriptions, isLoading } = useProgramStore();
  const [moments, setMoments] = useState<ReadMomentResponse[]>([]);
  const [notifications, setNotifications] = useState<NotificationListItem[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [loadedSections, setLoadedSections] = useState<Set<OptionType>>(new Set());

  const userId = useSearchParams().get("userId");
  const isOwnProfile = useMemo(() => !userId || userId === getUserId(), [userId]);

  // initialActiveOption이 변경되면 activeOption 업데이트
  useEffect(() => {
    if (initialActiveOption) {
      setActiveOption(initialActiveOption);
    }
  }, [initialActiveOption]);

  // 알림 데이터 가져오기 - 한 번만 로드하도록 최적화
  const fetchNotifications = useCallback(async () => {
    if (!isOwnProfile || loadedSections.has('notification')) return;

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
      setLoadedSections(prev => new Set(prev).add('notification'));
    } catch (err) {
      devError("알림 목록 조회 실패:", err);
      setNotifications([]);
    } finally {
      setNotificationsLoading(false);
    }
  }, [isOwnProfile, loadedSections]);

  // 다른 유저 프로필에서 알림 탭이 활성화되어 있다면 기본 탭으로 변경
  useEffect(() => {
    if (!isOwnProfile && activeOption === "notification") {
      setActiveOption("ticketbook");
    }
  }, [isOwnProfile, activeOption]);

  // 데이터 로드 함수들을 메모이제이션
  const fetchParticipationData = useCallback(async (targetUserId: string) => {
    if (loadedSections.has('participation')) return;
    
    const { getUserSubscriptionsBy } = useProgramStore.getState();
    await getUserSubscriptionsBy(targetUserId);
    setLoadedSections(prev => new Set(prev).add('participation'));
  }, [loadedSections]);

  const fetchMomentsData = useCallback(async (targetUserId: string) => {
    if (loadedSections.has('moment')) return;
    
    try {
      const moments = await getUserMoments(Number(targetUserId));
      console.log("ListBoxSection fetchMomentsData - raw moments:", moments);
      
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
      setLoadedSections(prev => new Set(prev).add('moment'));
    } catch (err) {
      devError("모먼트 로드 실패:", err);
      setMoments([]);
    }
  }, [loadedSections]);

  // 활성 섹션에 따라 필요한 데이터만 지연 로딩
  useEffect(() => {
    const targetUserId = userId || getUserId();
    if (!targetUserId) return;

    switch (activeOption) {
      case 'participation':
        fetchParticipationData(targetUserId);
        break;
      case 'moment':
        fetchMomentsData(targetUserId);
        break;
      case 'notification':
        if (isOwnProfile) {
          fetchNotifications();
        }
        break;
    }
  }, [activeOption, userId, isOwnProfile, fetchParticipationData, fetchMomentsData, fetchNotifications]);

  // 중복된 useEffect들을 제거 - 위의 통합된 useEffect가 처리

  // 이벤트 핸들러들을 메모이제이션
  const handleNotificationClick = useCallback(() => {
    if (isOwnProfile) {
      setActiveOption("notification");
    }
  }, [isOwnProfile]);

  const handleParticipationClick = useCallback(() => {
    setActiveOption("participation");
  }, []);

  const handleMomentClick = useCallback(() => {
    setActiveOption("moment");
  }, []);

  const handleTicketBookClick = useCallback(() => {
    setActiveOption("ticketbook");
  }, []);

  const renderContent = useMemo(() => {
    switch (activeOption) {
      case "notification":
        return (
          <div className="h-full overflow-y-auto">
            {notificationsLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-gray-400">로딩 중</div>
              </div>
            ) : notifications && notifications.length > 0 ? (
              <div className="h-full">
                <NotificationList
                  notifications={notifications}
                  onNotificationUpdate={fetchNotifications}
                  direction="vertical"
                />
              </div>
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
              <div className="h-full">
                <ChannelList
                  subscribes={userSubscriptions}
                  direction="horizontal"
                  isCreateButtonable={!userId || userId === getUserId()}
                  enableNavigation={true}
                />
              </div>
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
              <MomentDetailModal />
            </div>
          </div>
        );

      case "ticketbook":
        return (
          <div className="h-full overflow-y-auto">
            <TicketBookSection
              onParticipationClick={handleParticipationClick}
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
  }, [activeOption, notificationsLoading, notifications, fetchNotifications, isLoading, userSubscriptions, userId, moments, handleParticipationClick]);

  return (
    <div className={`flex flex-col h-full ${className || ""}`}>
      {/* 상단: StatusSection (옵션 선택 버튼들) - hideStatusSection이 true면 숨김 */}
      {!hideStatusSection && (
        <div className="flex-shrink-0 mb-4">
          <StatusSection
            onNotificationClick={handleNotificationClick}
            onParticipationClick={handleParticipationClick}
            onMomentClick={handleMomentClick}
            onTicketBookClick={handleTicketBookClick}
            activeOption={activeOption}
            onActiveChange={setActiveOption}
            isOwnProfile={isOwnProfile}
          />
        </div>
      )}

      {/* 하단: 선택된 옵션에 따른 리스트 컨텐츠 */}
      <div className="flex-1 min-h-0">{renderContent}</div>
      
      {/* 프로그램 상세 모달 */}
      <ProgramDetailModal />
    </div>
  );
}

// 컴포넌트를 메모이제이션하여 불필요한 리렌더링 방지
export default memo(ListBoxSection);
