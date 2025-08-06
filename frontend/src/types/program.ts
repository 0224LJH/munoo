import { Program, ProgramGroup, Hall, InfoImg, Artist, ProgramArtist, Subscribe } from './common';





// 프로그램 상세 정보 인터페이스
export interface ProgramDetail extends Program {
  group: ProgramGroup;
  hall: Hall;
  infoImgs: InfoImg[];
  artists: Artist[];
  isSubscribed?: boolean;
}

// 프로그램 목록 아이템 인터페이스
export interface ProgramListItem {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  thumbnailUrl: string;
  groupName: string;
  hallName: string;
  isSubscribed?: boolean;
}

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
  field: 'name' | 'startDate' | 'endDate' | 'runtime' | 'createdAt';
  order: 'asc' | 'desc';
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