import { Ticket, Program, User } from "./common";

// 티켓 상세 정보 인터페이스

export interface TicketSummary {
  id?: string;
  ticketType?: string;
  backgroundImageUrl?: string;
  backgroundColor?: string;
  isHorizontal?: boolean;
  isPosterImage?: boolean; // 포스터 이미지인지 구분하는 필드
}

export interface TicketGroup extends TicketSummary {
  attendanceDate?: string;
}

export interface TicketDetail extends TicketSummary {
  review?: string;
  programName?: string;
  artistName?: string;
  artistId?: string;
  programId?: string;
  attendanceDate?: string;
  textColor?: string;
}

export interface TicketCreate {
  programId: string;
  ticketType?: string;
  backgroundImageUrl?: string;
  backgroundColor?: string;
  textColor?: string;
  isHorizontal?: boolean;
  review?: string;
  artistId?: number;
  createdAt?: string;
  attendanceDate?: string;
}

// export interface TicketDetail extends Ticket {
//   program: {
//     id: number;
//     name: string;
//     startDate: string;
//     endDate: string;
//     hallName: string;
//     posterUrl: string;
//   };
//   user: {
//     id: number;
//     username: string;
//     handle: string;
//     profileUrl?: string;
//   };
// }

// // 티켓 목록 아이템 인터페이스
// export interface TicketListItem {
//   id: number;
//   isHorizontal: boolean;
//   ticketType: 'BART' | 'TANFI' | 'CAN' | 'MENDO';
//   review?: string;
//   attendanceDate: string;
//   backgroundColor?: string;
//   backgroundImg?: string;
//   textColor?: string;
// }

// // 티켓 검색 결과 인터페이스
// export interface TicketSearchResult {
//   tickets: TicketListItem[];
//   totalCount: number;
//   currentPage: number;
//   totalPages: number;
// }

// // 티켓 필터 옵션 인터페이스
// export interface TicketFilterOptions {
//   ticketType?: 'BART' | 'TANFI' | 'CAN' | 'MENDO';
//   dateRange?: {
//     start: string;
//     end: string;
//   };
//   programName?: string;
//   hallName?: string;
//   hasReview?: boolean;
// }

// // 티켓 정렬 옵션 인터페이스
// export interface TicketSortOptions {
//   field: 'createdAt' | 'startDate' | 'ticketType';
//   order: 'asc' | 'desc';
// }

// // 티켓 목록 Props 인터페이스
// export interface TicketListProps {
//   tickets: TicketListItem[];
//   onTicketClick?: (ticket: TicketListItem) => void;
//   onEditTicket?: (ticketId: number) => void;
//   loading?: boolean;
//   emptyMessage?: string;
// }

// // 티켓 카드 Props 인터페이스
// export interface TicketCardProps {
//   ticket: TicketListItem;
//   onClick?: () => void;
//   onEditClick?: () => void;
//   showEditButton?: boolean;
//   className?: string;
// }

// // 티켓 생성 폼 인터페이스
// export interface TicketCreateForm {
//   programId: number;
//   ticketType: 'BART' | 'TANFI' | 'CAN' | 'MENDO';
//   review?: string;
//   isHorizontal: boolean;
//   backgroundImg?: string;
//   backgroundColor?: string;
//   textColor?: string;
// }

// // 티켓 수정 폼 인터페이스
// export interface TicketUpdateForm {
//   review?: string;
//   isHorizontal?: boolean;
//   backgroundImg?: string;
//   backgroundColor?: string;
//   textColor?: string;
// }
