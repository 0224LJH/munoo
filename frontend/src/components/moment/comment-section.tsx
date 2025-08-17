"use client";

import { useState, useEffect } from "react";
import {
  createComment,
  getCommentList,
  createCommentLike,
  deleteComment,
  deleteCommentLike,
  updateComment,
} from "@/api/comments";
import { Comment, GetCommentListResponse } from "@/types/comment";
import Input from "../atoms/input";
import ImageComponent from "../atoms/image";
import { getUser } from "@/stores/userStore";
import { useToast } from "@/utils/toast";
import { devLog, devError } from "@/utils/logger";
import BoxedButton from "../atoms/boxed-button";
import { HeartIcon, OrangeHeartIcon } from "../icons/icons";
import IconButton from "../atoms/icon-button";
import styled from "styled-components";
import UserItem from "../organisms/user-item";
import { validateText, TEXT_LIMITS } from "@/utils/validation";
import Loading from "@/app/loading";
import { useMomentStore } from "@/stores/momentStore";

interface CommentSectionProps {
  momentId: number;
  userId: number;
  programId: number;
  onCommentEvent?: () => void; // 댓글 이벤트 발생 시 호출할 콜백
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-left: 0.5rem;
  padding-right: 0.5rem;
`;
// 댓글 폼 컴포넌트
const CommentForm = ({
  momentId,
  userId,
  onCommentAdded,
  parentCommentId,
  replyTo,
  onCancelReply,
}: {
  momentId: number;
  userId: number;
  onCommentAdded: (newComment?: Comment) => void;
  parentCommentId?: number;
  replyTo?: { id: number; handle: string } | null;
  onCancelReply?: () => void;
}) => {
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");
  const { success, error: showError } = useToast();

  const handleSubmit = async () => {
    // 유효성 검사
    const validation = validateText(
      commentText,
      TEXT_LIMITS.MAX_COMMENT_LENGTH,
      "댓글"
    );

    if (!validation.isValid) {
      setCommentError(validation.error || "");
      return;
    }

    try {
      await createComment({
        momentId,
        text: commentText,
        userId,
        parentCommentId,
      });

      setCommentText("");
      setCommentError("");
      onCommentAdded(); // 빈 함수로 호출 (실제 처리는 handleCommentAdded에서)
      success("댓글이 작성되었습니다.");
    } catch (error) {
      devError("댓글 작성 실패:", error);
      showError("댓글 작성에 실패했습니다.");
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // 클라이언트 사이드에서 길이 제한
    if (value.length <= TEXT_LIMITS.MAX_COMMENT_LENGTH) {
      setCommentText(value);
      // 에러 메시지 초기화
      if (commentError) {
        setCommentError("");
      }
    }
  };
  const user = getUser();

  return (
    <div className="border-t border-gray-200 p-4 min-w-full">
      {/* 답글 대상 정보 표시 */}
      {replyTo && (
        <div className="mb-3 p-2 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="text-sm text-orange-800">
              <span className="font-medium">@{replyTo.handle}</span>님에게 답글
            </div>
            <button
              onClick={onCancelReply}
              className="text-xs text-orange-600 hover:text-orange-800 underline"
            >
              답글 취소
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center space-x-3">
        <ImageComponent
          variant="userProfile"
          src={user?.profileImageUrl || "/default_profile.png"}
        />
        <div className="flex-1">
          <Input
            type="text"
            placeholder={
              replyTo ? "답글을 입력하세요..." : "댓글을 입력하세요..."
            }
            value={commentText}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            onChange={handleTextChange}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "0.25rem",
            }}
          >
            {commentError && (
              <div style={{ color: "#dc2626", fontSize: "0.75rem", flex: 1 }}>
                {commentError}
              </div>
            )}
            <div
              style={{
                color: "#6b7280",
                fontSize: "0.75rem",
                marginLeft: "auto",
              }}
            >
              {commentText.length}/{TEXT_LIMITS.MAX_COMMENT_LENGTH}
            </div>
          </div>
        </div>
        <button
          className="text-orange-400 font-medium text-sm hover:text-orange-600 disabled:text-gray-400"
          onClick={handleSubmit}
          disabled={
            !commentText.trim() ||
            commentText.length > TEXT_LIMITS.MAX_COMMENT_LENGTH
          }
        >
          {replyTo ? "답글" : "게시"}
        </button>
      </div>
    </div>
  );
};

// 댓글 아이템 컴포넌트
const CommentItem = ({
  comment,
  currentUserId,
  onCommentUpdated,
  onCommentDeleted,
  onReplyClick,
}: {
  comment: Comment;
  currentUserId: number;
  onCommentUpdated: () => void;
  onCommentDeleted: () => void;
  onReplyClick: (commentId: number, handle: string) => void;
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.text);
  const [editError, setEditError] = useState("");
  const [isLiking, setIsLiking] = useState(false);
  const { success, error: showError } = useToast();

  const isAuthor = comment.authorInfo.id === currentUserId;

  const handleLike = async () => {
    if (isLiking) return;

    try {
      setIsLiking(true);
      if (comment.liked) {
        await deleteCommentLike({
          commentId: comment.id,
          userId: currentUserId,
        });
      } else {
        await createCommentLike({
          commentId: comment.id,
          userId: currentUserId,
        });
      }
      onCommentUpdated();
      success(
        comment.liked ? "좋아요가 취소되었습니다." : "좋아요를 눌렀습니다."
      );
    } catch (error) {
      showError("좋아요 처리에 실패했습니다.");
      devError("좋아요 처리 실패:", error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleEdit = async () => {
    // 유효성 검사
    const validation = validateText(
      editText,
      TEXT_LIMITS.MAX_COMMENT_LENGTH,
      "댓글"
    );

    if (!validation.isValid) {
      setEditError(validation.error || "");
      return;
    }

    if (editText === comment.text) {
      setIsEditing(false);
      setEditError("");
      return;
    }

    try {
      await updateComment(comment.id, {
        text: editText,
        userId: currentUserId,
      });

      setIsEditing(false);
      setEditError("");
      onCommentUpdated();
      success("댓글이 수정되었습니다.");
    } catch (error) {
      showError("댓글 수정에 실패했습니다.");
      devError("댓글 수정 실패:", error);
    }
  };

  const handleDelete = async () => {
    if (!confirm("댓글을 삭제하시겠습니까?")) return;

    try {
      await deleteComment({
        commentId: comment.id,
      });
      onCommentDeleted();
      success("댓글이 삭제되었습니다.");
    } catch (error) {
      showError("댓글 삭제에 실패했습니다.");
      devError("댓글 삭제 실패:", error);
    }
  };

  const handleCancelEdit = () => {
    setEditText(comment.text);
    setEditError("");
    setIsEditing(false);
  };

  const handleReply = (commentId: number) => {
    // TODO: 답글 기능 구현
    devLog("답글 처리:", commentId);
  };

  return (
    <Wrapper>
      <div className="flex flex-col px-4 pb-4 pt-2 border-b border-gray-100">
        <UserItem
          id={comment.authorInfo.id}
          handle={comment.authorInfo.handle}
          profileImageUrl={
            comment.authorInfo.profileImageUrl || "/default_profile.png"
          }
          introduction=""
          size={32}
          className="flex-shrink-0"
        />
        <div className="flex-1">
          {isEditing ? (
            <div className="mt-2">
              <Input
                type="text"
                value={editText}
                onChange={(e) => {
                  const value = e.target.value;
                  // 클라이언트 사이드에서 길이 제한
                  if (value.length <= TEXT_LIMITS.MAX_COMMENT_LENGTH) {
                    setEditText(value);
                    // 에러 메시지 초기화
                    if (editError) {
                      setEditError("");
                    }
                  }
                }}
                className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleEdit();
                  if (e.key === "Escape") handleCancelEdit();
                }}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: "0.25rem",
                }}
              >
                {editError && (
                  <div
                    style={{ color: "#dc2626", fontSize: "0.75rem", flex: 1 }}
                  >
                    {editError}
                  </div>
                )}
                <div
                  style={{
                    color: "#6b7280",
                    fontSize: "0.75rem",
                    marginLeft: "auto",
                  }}
                >
                  {editText.length}/{TEXT_LIMITS.MAX_COMMENT_LENGTH}
                </div>
              </div>
              <div className="flex space-x-2 mt-2">
                <button
                  onClick={handleEdit}
                  disabled={
                    !editText.trim() ||
                    editText.length > TEXT_LIMITS.MAX_COMMENT_LENGTH
                  }
                  className="text-xs text-orange-400 hover:text-orange-600 disabled:text-gray-400"
                >
                  저장
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="text-xs text-gray-500 hover:text-gray-600"
                >
                  취소
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-row justify-between items-start mt-1">
              <p
                className="text-sm text-gray-800 ms-2 break-words whitespace-pre-wrap flex-1"
                style={{ overflowWrap: "anywhere", wordBreak: "break-all" }}
              >
                {comment.text}
              </p>
              <div className="flex items-center space-x-2 ml-2">
                <IconButton
                  className="hover:text-orange-500 rounded"
                  onClick={() => handleLike()}
                  icon={comment.liked ? <OrangeHeartIcon /> : <HeartIcon />}
                  size="xs"
                />
                <span className="text-xs text-gray-500">
                  {comment.likeCount}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
            {!comment.parentCommentId && (
              <button
                className="hover:text-orange-500 px-2 py-1 rounded"
                onClick={() =>
                  onReplyClick(comment.id, comment.authorInfo.handle)
                }
              >
                답글
              </button>
            )}
            {isAuthor && !isEditing && (
              <button
                className="hover:text-red-500 px-2 py-1 rounded"
                onClick={handleDelete}
              >
                삭제
              </button>
            )}
            {/* 디버깅용: 항상 표시 */}
            {/* <div className="text-xs text-gray-400">
                작성자: {comment.authorInfo.id}, 현재: {currentUserId}, 부모:{" "}
                {comment.parentCommentId}, isAuthor: {isAuthor ? "true" : "false"}
              </div> */}
          </div>
        </div>
      </div>
    </Wrapper>
  );
};

// 댓글 리스트 컴포넌트
const CommentList = ({
  comments,
  currentUserId,
  onCommentUpdated,
  onCommentDeleted,
  onReplyClick,
}: {
  comments: Comment[];
  currentUserId: number;
  onCommentUpdated: () => void;
  onCommentDeleted: () => void;
  onReplyClick: (commentId: number, handle: string) => void;
}) => {
  // 댓글을 계층 구조로 정리
  const organizeComments = (comments: Comment[]) => {
    const commentMap = new Map<number, Comment>();
    const rootComments: Comment[] = [];
    const childComments: Comment[] = [];

    // 모든 댓글을 Map에 저장
    comments.forEach((comment) => {
      commentMap.set(comment.id, comment);
    });

    // 부모-자식 관계 정리
    comments.forEach((comment) => {
      if (comment.parentCommentId) {
        childComments.push(comment);
      } else {
        rootComments.push(comment);
      }
    });

    return { rootComments, childComments, commentMap };
  };

  const { rootComments, childComments, commentMap } =
    organizeComments(comments);

  // 특정 부모 댓글의 자식 댓글들을 가져오는 함수
  const getChildComments = (parentId: number) => {
    return childComments.filter(
      (comment) => comment.parentCommentId === parentId
    );
  };

  // 재귀적으로 댓글을 렌더링하는 컴포넌트
  const renderCommentWithReplies = (comment: Comment, depth: number = 0) => {
    const replies = getChildComments(comment.id);

    return (
      <div
        key={comment.id}
        className={`${depth > 0 ? "ml-8 border-l-2 border-gray-200 pl-4" : ""}`}
      >
        <CommentItem
          comment={comment}
          currentUserId={currentUserId}
          onCommentUpdated={onCommentUpdated}
          onCommentDeleted={onCommentDeleted}
          onReplyClick={onReplyClick}
        />

        {/* 답글들 렌더링 */}
        {replies.length > 0 && (
          <div className="mt-2">
            {replies.map((reply) => renderCommentWithReplies(reply, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full">
      {comments.length === 0 ? (
        <div className="p-4 text-center text-gray-500">
          아직 댓글이 없습니다.
        </div>
      ) : (
        <div className="space-y-2 p-2">
          {rootComments.map((comment) => renderCommentWithReplies(comment))}
        </div>
      )}
    </div>
  );
};

// 메인 댓글 섹션 컴포넌트
const CommentSection = ({
  momentId,
  userId,
  programId,
  onCommentEvent,
}: CommentSectionProps) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyTo, setReplyTo] = useState<{ id: number; handle: string } | null>(
    null
  );
  const { error: showError } = useToast();
  const { updateCommentCount } = useMomentStore();

  const fetchComments = async () => {
    try {
      setLoading(true);
      const commentList = await getCommentList({ momentId, userId });
      // 댓글을 최신순으로 정렬 (createdAt 기준)
      const sortedComments = commentList.sort((a, b) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return dateB.getTime() - dateA.getTime();
      });
      setComments(sortedComments);
    } catch (error) {
      showError("댓글 목록을 불러오는데 실패했습니다.");
      devError("댓글 목록 가져오기 실패:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [momentId, userId]);

  const handleCommentAdded = async (newComment?: Comment) => {
    /* // 서버 응답을 기다린 후 전체 댓글 목록 새로고침
    await fetchComments();
    // 답글 모드 초기화
    setReplyTo(null);
    // 모달 새로고침으로 commentCount 업데이트
    onCommentEvent?.(); */

    if (newComment) {
      // 새 댓글을 목록에 추가 (깜박임 방지)
      setComments((prev) => [newComment, ...prev]);
    } else {
      // 새 댓글 정보가 없으면 전체 목록 새로고침
      await fetchComments();
    }
    // 답글 모드 초기화
    setReplyTo(null);
    // 모달 새로고침으로 commentCount 업데이트
    onCommentEvent?.();

    // momentStore의 commentCount 증가
    updateCommentCount(momentId, programId, true);
  };

  const handleCommentUpdated = async () => {
    // 댓글 수정 후 목록 새로고침
    await fetchComments();
    // 모달 새로고침으로 commentCount 업데이트
    onCommentEvent?.();
    // 댓글 수정은 commentCount에 영향 없음
  };

  const handleCommentDeleted = async () => {
    // 댓글 삭제 후 목록 새로고침
    await fetchComments();
    // 모달 새로고침으로 commentCount 업데이트
    onCommentEvent?.();
    // momentStore의 commentCount 감소
    updateCommentCount(momentId, programId, false);
  };

  const handleReplyClick = (commentId: number, handle: string) => {
    setReplyTo({ id: commentId, handle });
  };

  const handleCancelReply = () => {
    setReplyTo(null);
  };

  return (
    <div className="flex flex-col h-full">
      {/* 댓글 리스트 */}
      {loading ? (
        <Loading />
      ) : (
        <CommentList
          comments={comments}
          currentUserId={userId}
          onCommentUpdated={handleCommentUpdated}
          onCommentDeleted={handleCommentDeleted}
          onReplyClick={handleReplyClick}
        />
      )}

      {/* 댓글 폼 */}
      <CommentForm
        momentId={momentId}
        userId={userId}
        onCommentAdded={handleCommentAdded}
        parentCommentId={replyTo?.id}
        replyTo={replyTo}
        onCancelReply={handleCancelReply}
      />
    </div>
  );
};

export default CommentSection;
