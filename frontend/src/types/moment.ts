import {
  Moment,
  MomentImg,
  MomentLike,
  CommentLike,
  User,
  Pageable,
} from "@/types";

// 구 version
// 모멘트 생성 요청 (POST /api/moments)
export interface MomentData {
  userId: number;
  programId: number;
  title: string;
  content: string;
  momentType: "INFO" | "QUESTION" | "FREE" | null;
}

export interface CreateMomentRequest {
  data: MomentData;
  files?: File[]; // optional image files
}

// 모멘트 조회 응답 (GET /api/moments/{momentId}?userId={userId})
export interface MomentDto {
  id: number;
  authorInfo: {
    id: number;
    handle: string;
    profileImageUrl: string;
  };
  imageUrls: string[];
  programId: number;
  programName: string;
  type: "INFO" | "QUESTION" | "FREE" | null;
  title: string;
  content: string;
  liked: boolean;
  likeCount: number;
  commentCount: number;
}

export type ReadMomentResponse = {
  momentId: number;
  title: string;
  content: string;
  imageUrl?: string;
  momentType: "INFO" | "QUESTION" | "FREE" | null;
  liked?: boolean;
  likeCount?: number;
  commentCount?: number;
};
export type ReadMomentListResponse = ReadMomentResponse[];

// 모멘트 좋아요 요청/삭제 (POST,DELETE /api/moments/{momentId}/like/{userId})
export interface MomentLikeRequest {
  momentId: number;
  userId: number;
}
export interface MomentUnlikeRequest {
  momentId: number;
  userId: number;
}

// 모멘트 삭제 요청 (DELETE /api/moments/{momentId})
export interface DeleteMomentRequest {
  momentId: number;
  userId: number;
}

// 모멘트 수정 요청 (PATCH /api/moments/{momentId})
export interface PatchMomentRequest {
  momentId: number;
  title?: string;
  content?: string;
  momentType?: "INFO" | "QUESTION" | "FREE" | null;
}

// 피드 가져오기
export interface FeedRequest {
  programId: number;
  userId: number;
  page: number;
  momentType?: "INFO" | "QUESTION" | "FREE" | null;
}

// 페이지네이션된 모먼트 목록 응답
export interface PaginatedMomentResponse {
  content: ReadMomentResponse[];
  pageable: Pageable;
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  sort: {
    empty: boolean;
    sorted: boolean;
    unsorted: boolean;
  };
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

// 사용자가 작성한 모먼트 리스트 조회
export interface UserMomentListRequest {
  userId: number;
}

// 사용자가 작성한 모먼트 리스트 조회 응답
export interface UserMomentListResponse {
  momentList: MomentDto[];
}

// 모멘트 검색
export interface SearchMomentResponse {
  momentId: number;
  programId: number;
  programName: string;
  title: string;
  content: string;
  imageUrl?: string;
  momentType: string;
}

/* // 모먼트 상세 정보 인터페이스
export interface MomentDetail extends Moment {
  owner: {
    id: number;
    username: string;
    handle: string;
    profileUrl?: string;
  };
  program?: {
    id: number;
    name: string;
    posterUrl: string;
  };
  images: MomentImg[];
  comments: CommentDetail[];
  isLikedByCurrentUser?: boolean;
}

// 댓글 상세 정보 인터페이스
export interface CommentDetail extends Comment {
  user: {
    id: number;
    username: string;
    handle: string;
    profileUrl?: string;
  };
  isLikedByCurrentUser?: boolean;
}

// 모먼트 목록 아이템 인터페이스
export interface MomentListItem {
  id: number;
  category: "all" | "info" | "question" | "free";
  title: string;
  content: string;
  likeCount: number;
  commentCount: number;
  viewCount: number;
  createdAt: string;
  owner: {
    id: number;
    username: string;
    handle: string;
    profileUrl?: string;
  };
  program?: {
    id: number;
    name: string;
    posterUrl: string;
  };
  images: MomentImg[];
  isLikedByCurrentUser?: boolean;
}

// 모먼트 검색 결과 인터페이스
export interface MomentSearchResult {
  moments: MomentListItem[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

// 모먼트 필터 옵션 인터페이스
export interface MomentFilterOptions {
  search?: string;
  ownerId?: number;
  programId?: number;
  hasImages?: boolean;
  dateRange?: {
    start: string;
    end: string;
  };
}

// 모먼트 정렬 옵션 인터페이스
export interface MomentSortOptions {
  field: "createdAt" | "likeCount" | "commentCount" | "viewCount";
  order: "asc" | "desc";
}

// 모먼트 목록 Props 인터페이스
export interface MomentListProps {
  moments: MomentListItem[];
  onMomentClick?: (moment: MomentListItem) => void;
  onLikeToggle?: (momentId: number) => void;
  onCommentClick?: (momentId: number) => void;
  loading?: boolean;
  emptyMessage?: string;
}

// 모먼트 카드 Props 인터페이스
export interface MomentCardProps {
  moment: MomentListItem;
  onClick?: () => void;
  onLikeClick?: () => void;
  onCommentClick?: () => void;
  showLikeButton?: boolean;
  showCommentButton?: boolean;
  className?: string;
}

// 모먼트 생성 폼 인터페이스
export interface MomentCreateForm {
  programId?: number;
  title: string;
  content: string;
  images?: File[];
}

// 모먼트 수정 폼 인터페이스
export interface MomentUpdateForm {
  title: string;
  content: string;
  images?: File[];
}

// 댓글 생성 폼 인터페이스
export interface CommentCreateForm {
  content: string;
}

// 댓글 수정 폼 인터페이스
export interface CommentUpdateForm {
  content: string;
}

// 모먼트 상세 페이지 Props 인터페이스
export interface MomentDetailProps {
  moment: MomentDetail;
  onLikeToggle?: (momentId: number) => void;
  onCommentCreate?: (comment: CommentCreateForm) => void;
  onCommentUpdate?: (commentId: number, content: string) => void;
  onCommentDelete?: (commentId: number) => void;
  onMomentDelete?: (momentId: number) => void;
  isOwnMoment?: boolean;
} */
