import React, { useState } from "react";
import BodyText from "../atoms/body-text";
import { NotificationListItem } from "@/types";
import { deleteNotification, readNotification } from "@/api/notifications";
import { showErrorGlobal } from "@/utils/toast";
import { CloseIcon } from "../icons/icons";
import { devError } from "@/utils/logger";

interface NotificationListProps {
  notifications: NotificationListItem[];
  onNotificationUpdate?: () => void; // 알림 목록 새로고침용 콜백
  direction?: "horizontal" | "vertical";
}

const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  onNotificationUpdate,
  direction = "vertical",
}) => {
  const [loadingNotifications, setLoadingNotifications] = useState<Set<number>>(
    new Set()
  );
  const [deletingNotifications, setDeletingNotifications] = useState<
    Set<number>
  >(new Set());

  // 알림 읽음 처리
  const handleRead = async (id: number) => {
    // 이미 처리 중인 알림이면 무시
    if (loadingNotifications.has(id)) return;

    // 이미 읽은 알림이면 무시
    const notification = notifications.find((n) => n.id === id);
    if (notification?.read) return;

    try {
      setLoadingNotifications((prev) => new Set(prev).add(id));

      const res = await readNotification(id);
      if (res.status && res.status > 400) {
        showErrorGlobal("알림 읽음 처리 실패");
      }

      // 성공 시 알림 목록 새로고침
      onNotificationUpdate?.();
    } catch (err) {
      devError("알림 읽음 처리 실패:", err);
      showErrorGlobal("알림 읽음 처리 실패");
    } finally {
      setLoadingNotifications((prev) => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };
  const flexDirectionClass = direction === "vertical" ? "flex-col" : "flex-row";

  // 알림 삭제
  const handleDelete = async (id: number) => {
    // 이미 삭제 중인 알림이면 무시
    if (deletingNotifications.has(id)) return;

    try {
      // 삭제 애니메이션 시작
      setDeletingNotifications((prev) => new Set(prev).add(id));

      // 실제 삭제 요청 (애니메이션과 동시에)
      const deletePromise = deleteNotification(id);

      // 최소 300ms 애니메이션 시간 보장
      const [res] = await Promise.all([
        deletePromise,
        new Promise((resolve) => setTimeout(resolve, 300)),
      ]);

      if (res.status && res.status > 400) {
        showErrorGlobal("알림 삭제 실패");
        // 실패 시 삭제 상태 제거
        setDeletingNotifications((prev) => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
      } else {
        // 성공 시 목록 새로고침 (삭제 상태는 새 목록에서 자동으로 제거됨)
        onNotificationUpdate?.();
      }
    } catch (err) {
      devError("알림 삭제 실패:", err);
      showErrorGlobal("알림 삭제 실패");
    }
  };

  // 디버깅용 로그
  // devLog("NotificationList received notifications:", notifications.length, notifications);

  if (!notifications.length) {
    return (
      <div className={`p-6 text-center text-gray-400`}>알림이 없습니다.</div>
    );
  }

  // 정렬: 안읽은 메시지 우선, 그 다음 id 순 (최신순)
  const sortedNotifications = [...notifications].sort((a, b) => {
    // 읽지 않은 상태 우선 정렬
    if (a.read !== b.read) {
      return a.read ? 1 : -1; // 안읽은 것(false)이 위로
    }
    // 같은 읽음 상태면 id 내림차순 (최신순)
    return b.id - a.id;
  });

  return (
    <ul
      className={`flex ${flexDirectionClass} w-full mx-auto transition-all duration-200 ${
        direction === "vertical" ? "space-y-3" : "space-x-3"
      }`}
      style={{ minHeight: "fit-content" }}
    >
      {sortedNotifications.map((noti) => (
        <li
          key={noti.id}
          className={`relative w-full block p-4 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700 min-h-24 overflow-hidden cursor-pointer transition-all duration-300 ease-out will-change-transform ${
            !noti.read ? `!bg-orange-50 dark:!bg-orange-900/20` : ""
          } ${
            deletingNotifications.has(noti.id)
              ? "opacity-0 scale-95 transform -translate-y-2 max-h-0 mb-0 pb-0 pt-0"
              : "opacity-100 scale-100 transform translate-y-0 max-h-96"
          }`}
          style={{
            transition: deletingNotifications.has(noti.id)
              ? "all 300ms ease-out"
              : "all 200ms ease-in-out",
          }}
          onClick={() =>
            !deletingNotifications.has(noti.id) && handleRead(noti.id)
          }
        >
          {/* 상단: 닫기 버튼 */}
          <div className="absolute top-2 right-2">
            <button
              onClick={(e) => {
                e.stopPropagation(); // 알림 클릭 이벤트 방지
                if (!deletingNotifications.has(noti.id)) {
                  handleDelete(noti.id);
                }
              }}
              disabled={deletingNotifications.has(noti.id)}
              className={`p-1 rounded-full transition-colors duration-200 ${
                deletingNotifications.has(noti.id)
                  ? "cursor-not-allowed opacity-50"
                  : "hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer"
              }`}
            >
              <div className="w-4 h-4 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">
                <CloseIcon />
              </div>
            </button>
          </div>

          {/* 메시지 본문과 오렌지 점 */}
          <div className="flex items-start space-x-2 pr-8">
            {/* 읽지 않은 알림에만 오렌지 점 표시 */}
            {!noti.read && (
              <div className="flex-shrink-0 mt-1">
                <span className="w-2 h-2 bg-orange-500 rounded-full block"></span>
              </div>
            )}

            {/* 메시지 본문 */}
            <div className="flex-1">
              <BodyText
                weight="normal"
                size="sm"
                color={!noti.read ? "dark" : "gray"}
                className="line-clamp-1"
              >
                {noti.message || "알림이 있어요"}
              </BodyText>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
};
export default NotificationList;
