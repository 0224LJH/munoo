import { api, ApiResponse } from "../utils/api";
import {
  GetCommentListParams,
  GetCommentListResponse,
  CreateCommentBody,
  CreateCommentResponse,
  DeleteCommentParams,
  DeleteCommentResponse,
  CommentLikeParams,
  CreateCommentLikeResponse,
  DeleteCommentLikeResponse,
  UpdateCommentBody,
  UpdateCommentResponse,
} from "../types/comment";
import { devLog } from "@/utils/logger";

// [GET] 댓글 목록 가져오기
export const getCommentList = async (
  params: GetCommentListParams
): Promise<GetCommentListResponse> => {
  const queryParams = new URLSearchParams({
    momentId: params.momentId.toString(),
    userId: params.userId.toString(),
  });
  const endpoint = `/api/comments?${queryParams}`;
  const response = await api.get<GetCommentListResponse>(endpoint);
  return response.data || [];
};

// [POST] 댓글 추가
export const createComment = async (
  body: CreateCommentBody
): Promise<ApiResponse<void>> => {
  const endpoint = `/api/comments`;
  return await api.post<void>(endpoint, body);
};

// [PUT] 댓글 수정 (지금 없음)
export const updateComment = async (
  commentId: number,
  body: UpdateCommentBody
): Promise<ApiResponse<void>> => {
  return await api.put<void>(`/api/comments/${commentId}`, body);
};

// [DELETE] 댓글 삭제
export const deleteComment = async (
  params: DeleteCommentParams
): Promise<ApiResponse<void>> => {
  devLog("deleteComment", params);
  return await api.delete<void>(`/api/comments/${params.commentId}`);
};

// [POST] 댓글 좋아요 누르기
export const createCommentLike = async (
  params: CommentLikeParams
): Promise<ApiResponse<void>> => {
  devLog("createCommentLike", params);
  return await api.post<void>(
    `/api/comments/${params.commentId}/like/${params.userId}`
  );
};

// [DELETE] 댓글 좋아요 취소
export const deleteCommentLike = async (
  params: CommentLikeParams
): Promise<ApiResponse<void>> => {
  devLog("deleteCommentLike", params);
  return await api.delete<void>(
    `/api/comments/${params.commentId}/like/${params.userId}`
  );
};
