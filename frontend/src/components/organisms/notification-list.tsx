import React from "react";
// import { Notification } from "@/types/notification";
// import { cn } from "@/lib/utils";
import BodyText from "../atoms/body-text";

// ImageComponent의 타입과 일치하도록 정의
export interface NotificationItem {
  id: number;
  actorId: number;
  receiverId: number;
  typeId: number;
  contentLink: string;
  createdAt: string; // ISO timestamp
  deletedAt?: string | null;
  isRead: boolean;
  // 여기에 추가 정보(ex. actor 닉네임, type 텍스트 매핑 결과)도 넣으면 UI쪽에서 편함
}

const notificationTypeMap: { [key: number]: string } = {
  1: "내 모먼트에 누군가가 좋아요를 눌렀어요!",
  2: "새 모먼트가 등록됐어요!",
  3: "댓글에 누군가가 좋아요를 눌렀어요!",
  4: "새 댓글이 달렸어요!",
  5: "누군가 나를 팔로우했어요!",
  6: "모먼트가 추천됐어요!",
  7: "태그로 언급되었어요!",
};


interface NotificationListProps {
  notifications: NotificationItem[];
  onRead: (id: number) => void;
  direction?: "horizontal" | "vertical";
}

function formatTimestamp(iso: string) {
  // 예: "2025-07-29 14:01" 형태
  const date = new Date(iso);
  return `${date.getFullYear()}-${
    date.getMonth() + 1
  }-${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(
    2,
    "0"
  )}`;
}

const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  onRead,
  direction = "vertical",
}) => {
  const flexDirectionClass = direction === "vertical" ? "flex-col" : "flex-row";

  // 디버깅용 로그
  // console.log("NotificationList received notifications:", notifications.length, notifications);

  if (!notifications.length) {
    return (
      <div className={`p-6 text-center text-gray-400`}>알림이 없습니다.</div>
    );
  }

  return (
    <ul className={`flex ${flexDirectionClass} w-full mx-auto mt-4 ${
      direction === "vertical" ? "space-y-3" : "space-x-3"
    }`}>
      {notifications.map((noti) => (
        <li
          key={noti.id}
          className={`bg-white border border-dark rounded-lg p-3 w-full min-h-24 relative cursor-pointer hover:bg-orange-100 transition ${
            !noti.isRead ? `bg-orange-50 ` : ""
          }`}
          onClick={() => onRead(noti.id)}
        >
          {/* 메시지 본문과 오렌지 점 */}
          <div className="flex items-start space-x-2">
            {/* 읽지 않은 알림에만 오렌지 점 표시 */}
            {!noti.isRead && (
              <div className="flex-shrink-0 mt-1">
                <span className="w-2 h-2 bg-orange-500 rounded-full block"></span>
              </div>
            )}
            
            {/* 메시지 본문 */}
            <div className="flex-1">
              <BodyText
                weight="normal"
                size="sm"
                color={!noti.isRead ? "dark" : "gray"}
                className="line-clamp-1"
              >
                {notificationTypeMap[noti.typeId] || "알림이 있어요"}
              </BodyText>
              <div className={`text-xs mt-1 ${!noti.isRead ? 'text-black' : 'text-gray-400'}`}>
                {formatTimestamp(noti.createdAt)}
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
};
export default NotificationList;
