import {
  Program,
  ProgramGroup,
  Hall,
  InfoImg,
  Artist,
  ProgramArtist,
  Subscribe,
} from "./common";

// // 공통 타입
export interface ProgramSummaryDto {
  id: number;
  programGroupId: number;
  programGroupName: string;
  hallName: string;
  name: string;
  ageLimit: string;
  thumbnailUrl: string;
  posterUrl: string;
  animatedPosterUrl?: string;
}

export interface Pageable {
  pageNumber: number;
  pageSize: number;
  offset: number;
  paged: boolean;
  unpaged: boolean;
  sort: {
    empty: boolean;
    sorted: boolean;
    unsorted: boolean;
  };
}

// 1. 프로그램 리스트 조회 (/api/program)
export interface ProgramListResponse {
  content: ProgramSummaryDto[];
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

// 2. 프로그램 상세 조회 (/api/program/{programId})
export interface ProgramDetailDto {
  id: number;
  programGroupId: number;
  programGroupName: string;
  hallKopisId: string;
  hallName: string;
  name: string;
  startDate: string; // "YYYY-MM-DD"
  endDate: string; // "YYYY-MM-DD"
  runtime?: number;
  ageLimit: string;
  posterUrl: string;
  thumbnailUrl?: string;
  animatedPosterUrl?: string;
}

export interface ProgramDetailResponse {
  programDto: ProgramDetailDto;
  artists: Artist[];
  infoImages: {
    imageUrls: string[];
  };
}

// 3. 프로그램 검색 (/api/program/search/?keyword=...)
export type SearchProgramResponse = ProgramListResponse; // 동일 구조로 추정

// 4. 프로그램 추천 (/api/program/recommendation)
export type RecommendProgramResponse = ProgramListResponse; // 동일 구조로 추정

// 5. 프로그램 리스트 조회
export interface ProgramListRequestParams {
  userId?: number;
  groupId?: number;
  page?: number;
  totalPages?: number;
  size?: number;
  onlyActive?: boolean;
}
export interface ProgramSubscribeRequestParams {
  programId: number;
  userId: number;
}

export interface ProgramLocationMapRequestParams {
  position: {
    lat: number;
    lng: number;
  };
  content: string;
}

export interface ProgramHallResponse {
  id: number;
  hallName: string;
  name: string;
  startDate: string;
  endDate: string;
  address: string;
}

/////////////////이전꺼

// 프로그램 상세 정보 인터페이스
// export interface ProgramDetail extends Program {
//   group: ProgramGroup;
//   hall: Hall;
//   infoImgs: InfoImg[];
//   artists: Artist[];
//   isSubscribed?: boolean;
// }

// 프로그램 목록 아이템 인터페이스
// export interface ProgramListItem {
//   id: number;
//   name: string;
//   startDate: string;
//   endDate: string;
//   thumbnailUrl: string;
//   videoUrl?: string
//   groupName: string;
//   hallName: string;
//   isSubscribed?: boolean;
// }

/*

// 프로그램 검색 결과 인터페이스
export interface ProgramSearchResult {
  programs: ProgramListItem[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

// 프로그램 필터 옵션 인터페이스
export interface ProgramFilterOptions {
  search?: string;
  groupId?: number;
  hallId?: number;
  dateRange?: {
    start: string;
    end: string;
  };
  artistId?: number;
}

// 프로그램 정렬 옵션 인터페이스
export interface ProgramSortOptions {
  field: "name" | "startDate" | "endDate" | "runtime" | "createdAt";
  order: "asc" | "desc";
}

// 프로그램 상세 페이지 Props 인터페이스
export interface ProgramDetailProps {
  program: ProgramDetail;
  onSubscribeToggle?: (programId: number) => void;
  onTicketPurchase?: (programId: number) => void;
}

// 프로그램 목록 Props 인터페이스
export interface ProgramListProps {
  programs: ProgramListItem[];
  onProgramClick?: (program: ProgramListItem) => void;
  onSubscribeToggle?: (programId: number) => void;
  loading?: boolean;
  emptyMessage?: string;
}

// 프로그램 카드 Props 인터페이스
export interface ProgramCardProps {
  program: ProgramListItem;
  onClick?: () => void;
  onSubscribeClick?: () => void;
  showSubscribeButton?: boolean;
  className?: string;
}
 */
