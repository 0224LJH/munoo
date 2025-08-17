// 공통 기본 인터페이스
export interface BaseEntity {
  id: number;
  createdAt?: string;
  updatedAt?: string;
}

// 사용자 관련 인터페이스 (ERD users 테이블 기반)
export interface User extends BaseEntity {
  userName: string;
  profileImageUrl: string;
  introduction: string;
  handle: string;
}

// 프로그램 그룹 관련 인터페이스 (ERD program_groups 테이블 기반)
export interface ProgramGroup extends BaseEntity {
  name: string;
}

// 공연장 관련 인터페이스 (ERD halls 테이블 기반)
export interface Hall extends BaseEntity {
  kospiId: string;
  name: string;
  seatScale: number;
  latitude: number;
  longitude: number;
  address: string;
  nolibang: boolean;
  suyu: boolean;
  parkbarrier: boolean;
  restbarrier: boolean;
  runwbarrier: boolean;
  elevbarrier: boolean;
  parkinglot: boolean;
}

// 프로그램 관련 인터페이스 (ERD programs 테이블 기반)
export interface Program extends BaseEntity {
  kopisId: string;
  groupId: number;
  hallId: number;
  name: string;
  startDate: string;
  endDate: string;
  runtime: number;
  ageLimit: string;
  posterUrl: string;
  thumbnailUrl: string;
}

// 프로그램 정보 이미지 관련 인터페이스 (ERD info_imgs 테이블 기반)
export interface InfoImg extends BaseEntity {
  programId: number;
  imgUrl: string;
  imgOrder: number;
}

// 모먼트 관련 인터페이스 (ERD moments 테이블 기반)
export interface Moment extends BaseEntity {
  id: number;
  userId: number;
  programId?: number;
  imageIds: number[];
  likeCount: number;
  commentCount: number;
  category: string;
  title: string;
  content: string;
}

// 모먼트 이미지 관련 인터페이스 (ERD moment_imgs 테이블 기반)
export interface MomentImg extends BaseEntity {
  momentId: number;
  imgUrl: string;
  imgOrder: number;
}

// 모먼트 좋아요 관련 인터페이스 (ERD moment_likes 테이블 기반)
export interface MomentLike {
  momentId: number;
  userId: number;
}

// 댓글 관련 인터페이스 (ERD comments 테이블 기반)
// export interface Comment extends BaseEntity {
//   momentId: number;
//   userId: number;
//   content: string;
//   likeCount: number;
//   commentCount: number;
// }

// 댓글 좋아요 관련 인터페이스 (ERD comment_likes 테이블 기반)
export interface CommentLike extends BaseEntity {
  commentId: number;
  userId: number;
}

// 팔로우 관련 인터페이스 (ERD follows 테이블 기반)
export interface Follow extends BaseEntity {
  followerId: number;
  followeeId: number;
}

// 알림 타입 관련 인터페이스 (ERD notification_types 테이블 기반)
export interface NotificationType extends BaseEntity {
  type: string;
}

// 알림 관련 인터페이스 (ERD notifications 테이블 기반)
export interface Notification extends BaseEntity {
  actorId: number;
  receiverId: number;
  typeId: number;
  contentLink: string;
  isRead: boolean;
}

// 아티스트 관련 인터페이스 (ERD artists 테이블 기반)
export interface Artist extends BaseEntity {
  name: string;
  profileImg?: string;
  spotifyId?: string;
}

// 프로그램 아티스트 연결 관련 인터페이스 (ERD program_artists 테이블 기반)
export interface ProgramArtist {
  artistId: number;
  programId: number;
  uploaderId: number;
}

// 구독 관련 인터페이스 (ERD subscribes 테이블 기반)
export interface Subscribe extends BaseEntity {
  userId: number;
  programId: number;
  active: boolean;
}

// 티켓 관련 인터페이스 (ERD tickets 테이블 기반)
export interface Ticket extends BaseEntity {
  userId: number;
  programId: number;
  ticketType: "BART" | "TANFI" | "CAN" | "MENDO";
  review?: string;
  isHorizontal: boolean;
  backgroundImg?: string;
  backgroundColor?: string;
  textColor?: string;
}

// 액션 관련 인터페이스 (ERD actions 테이블 기반)
export interface Action extends BaseEntity {
  action: string;
}

// 스탬프 관련 인터페이스 (ERD stamps 테이블 기반)
export interface Stamp extends BaseEntity {
  actionId: number;
  name: string;
  imgUrl: string;
  introduction: string;
  goal: number;
}

// 사용자 액션 관련 인터페이스 (ERD user_actions 테이블 기반)
export interface UserAction {
  userId: number;
  actionId: number;
  count: number;
}

// 사용자 스탬프 관련 인터페이스 (ERD user_stamps 테이블 기반)
export interface UserStamp {
  userId: number;
  stampId: number;
  createdAt: string;
}

// 프로필 스타일 관련 인터페이스 (ERD profile_styles 테이블 기반)
export interface ProfileStyle {
  userId: number;
  backgroundColor?: string;
  textColor?: string;
}

// 프로필 아이템 관련 인터페이스 (ERD profile_items 테이블 기반)
export interface ProfileItem extends BaseEntity {
  userId: number;
  profileType: "TEXT" | "IMAGE" | "STAMP";
  content: string;
  style?: string; // JSON string
  itemOrder: number;
}

export interface ProfileItemRequest extends BaseEntity {
  isText: boolean;
  style?: string; // JSON string
  content: string;
  itemOrder: number;
  itemId?: number;
}

// API 응답 관련 인터페이스
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// 필터링 및 정렬 관련 인터페이스
export interface FilterOptions {
  search?: string;
  category?: number;
  dateRange?: {
    start: string;
    end: string;
  };
  priceRange?: {
    min: number;
    max: number;
  };
  location?: string;
}

export interface SortOptions {
  field: string;
  order: "asc" | "desc";
}

// 페이지네이션 관련 인터페이스
export interface PaginationParams {
  page: number;
  limit: number;
}

// 폼 데이터 관련 인터페이스
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface ProfileUpdateForm {
  username?: string;
  introduction?: string;
  profileUrl?: string;
}

// 상태 관리 관련 인터페이스
export interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// 라우팅 관련 인터페이스
export interface RouteParams {
  id?: string;
  userId?: string;
  programId?: string;
}

// 컴포넌트 Props 관련 인터페이스
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface ClickableComponentProps extends BaseComponentProps {
  onClick?: () => void;
  disabled?: boolean;
}

// 이미지 관련 인터페이스
export interface ImageData {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

// 날짜 관련 인터페이스
export interface DateRange {
  startDate: string;
  endDate: string;
}

// 위치 관련 인터페이스
export interface Location {
  latitude: number;
  longitude: number;
  address: string;
  name?: string;
}

export type ToastType = "success" | "warning" | "error" | "notification";
export type ToastItemType = {
  id: string;
  type: ToastType;
  message: string;
  extraContent?: React.ReactNode;
};
