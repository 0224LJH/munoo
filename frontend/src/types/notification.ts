import { Notification, NotificationType, User } from './common';

// 알림 상세 정보 인터페이스
export interface NotificationDetail extends Notification {
  actor: {
    id: number;
    username: string;
    handle: string;
    profileUrl?: string;
  };
  receiver: {
    id: number;
    username: string;
    handle: string;
    profileUrl?: string;
  };
  type: {
    id: number;
    type: string;
  };
}

// 알림 목록 아이템 인터페이스
export interface NotificationListItem {
  id: number;
  actorUsername: string;
  actorHandle: string;
  actorProfileUrl?: string;
  typeName: string;
  contentLink: string;
  isRead: boolean;
  createdAt: string;
}

// 알림 검색 결과 인터페이스
export interface NotificationSearchResult {
  notifications: NotificationListItem[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  unreadCount: number;
}

// 알림 필터 옵션 인터페이스
export interface NotificationFilterOptions {
  isRead?: boolean;
  typeId?: number;
  dateRange?: {
    start: string;
    end: string;
  };
}

// 알림 정렬 옵션 인터페이스
export interface NotificationSortOptions {
  field: 'createdAt' | 'isRead';
  order: 'asc' | 'desc';
}

// 알림 목록 Props 인터페이스
export interface NotificationListProps {
  notifications: NotificationListItem[];
  onNotificationClick?: (notification: NotificationListItem) => void;
  onMarkAsRead?: (notificationId: number) => void;
  onMarkAllAsRead?: () => void;
  loading?: boolean;
  emptyMessage?: string;
}

// 알림 카드 Props 인터페이스
export interface NotificationCardProps {
  notification: NotificationListItem;
  onClick?: () => void;
  onMarkAsRead?: () => void;
  showMarkAsReadButton?: boolean;
  className?: string;
}

// 알림 설정 인터페이스
export interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  inAppNotifications: boolean;
  notificationTypes: {
    [key: string]: boolean;
  };
}

// 알림 생성 인터페이스
export interface NotificationCreate {
  actorId: number;
  receiverId: number;
  typeId: number;
  contentLink: string;
}

// 알림 읽음 처리 인터페이스
export interface NotificationReadUpdate {
  notificationId: number;
  isRead: boolean;
}

// 알림 일괄 읽음 처리 인터페이스
export interface NotificationBulkReadUpdate {
  notificationIds: number[];
  isRead: boolean;
}

// 알림 통계 인터페이스
export interface NotificationStats {
  totalCount: number;
  unreadCount: number;
  readCount: number;
  byType: {
    [key: string]: number;
  };
} 