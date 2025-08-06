import {
  Moment,
  MomentImg,
  MomentLike,
  Comment,
  CommentLike,
  User,
} from "./common";

// 모먼트 상세 정보 인터페이스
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
}
