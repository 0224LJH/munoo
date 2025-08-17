import { Notification, NotificationType, User } from "./common";

// 알림 목록 아이템
export interface NotificationListItem { 
  id: number;
  message?: string;
  read?: boolean;
}

// 알림 목록
export interface NotificationList {
  content: NotificationListItem[];
}
