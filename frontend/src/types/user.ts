import { User, ProfileStyle, ProfileItem } from './common';

// 기본 사용자 데이터 인터페이스
export interface SignupData {
  email: string;
  password: string;
  username: string;
  handle: string;
}

export interface LoginData {
  email: string;
  password: string;
}

// 비밀번호 변경 폼 인터페이스
export interface PasswordChangeForm {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

// 사용자 프로필 인터페이스
export interface UserProfile extends User {
  followersCount: number;
  followingCount: number;
  momentsCount: number;
  ticketsCount: number;
  isFollowing?: boolean;
  isFollowedByCurrentUser?: boolean;
  profileStyle?: ProfileStyle;
  profileItems?: ProfileItem[];
}

// 사용자 목록 아이템 인터페이스
export interface UserListItem {
  id: number;
  username: string;
  handle: string;
  profileUrl?: string;
  introduction?: string;
  followersCount: number;
  isFollowing?: boolean;
  isFollowedByCurrentUser?: boolean;
}

// 사용자 검색 결과 인터페이스
export interface UserSearchResult {
  users: UserListItem[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

// 사용자 필터 옵션 인터페이스
export interface UserFilterOptions {
  search?: string;
  hasMoments?: boolean;
  hasTickets?: boolean;
}

// 사용자 정렬 옵션 인터페이스
export interface UserSortOptions {
  field: 'username' | 'handle' | 'createdAt' | 'followersCount';
  order: 'asc' | 'desc';
}

// 사용자 프로필 페이지 Props 인터페이스
export interface UserProfileProps {
  user: UserProfile;
  onFollowToggle?: (userId: number) => void;
  onEditProfile?: () => void;
  isOwnProfile?: boolean;
}

// 사용자 목록 Props 인터페이스
export interface UserListProps {
  users: UserListItem[];
  onUserClick?: (user: UserListItem) => void;
  onFollowToggle?: (userId: number) => void;
  loading?: boolean;
  emptyMessage?: string;
}

// 사용자 카드 Props 인터페이스
export interface UserCardProps {
  user: UserListItem;
  onClick?: () => void;
  onFollowClick?: () => void;
  showFollowButton?: boolean;
  className?: string;
}

// 사용자 액션 통계 인터페이스
export interface UserActionStats {
  userId: number;
  actions: {
    actionId: number;
    actionName: string;
    count: number;
  }[];
}

// 사용자 스탬프 인터페이스
export interface UserStampInfo {
  userId: number;
  stamps: {
    stampId: number;
    stampName: string;
    stampImg: string;
    earnedAt: string;
  }[];
}
