import { BaseEntity } from "./common";

// 댓글의 기본 구조
export interface Comment extends BaseEntity {
  id: number;
  momentId: number;
  authorInfo: {
    id: number;
    handle: string;
    profileImageUrl: string;
  };
  parentCommentId?: number;
  likeCount: number;
  liked: boolean;
  text: string;
}

// [GET] 댓글 목록 가져오기
export interface GetCommentListParams {
  momentId: number;
  userId: number;
}
export type GetCommentListResponse = Comment[];

// [POST] 댓글 추가
export interface CreateCommentBody {
  momentId: number;
  text: string;
  userId: number;
  parentCommentId?: number;
}
export type CreateCommentResponse = void; // 201: 본문 없음

// [PUT] 댓글 수정
export interface UpdateCommentBody {
  text: string;
  userId: number;
}
export type UpdateCommentResponse = void; // 200: 본문 없음

// [DELETE] 댓글 삭제
export interface DeleteCommentParams {
  commentId: number;
}
export type DeleteCommentResponse = void; // 200: 본문 없음

// [POST] 댓글 좋아요 누르기
export interface CommentLikeParams {
  commentId: number;
  userId: number;
}
export type CreateCommentLikeResponse = void; // 200: 본문 없음

// [DELETE] 댓글 좋아요 취소
export type DeleteCommentLikeResponse = void; // 200: 본문 없음

// 에러 응답 (400, 403 등)
export interface ErrorResponse {
  message?: string; // 필요에 따라 추가
}
