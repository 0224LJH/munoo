"use client";

import { useMomentDetailStore } from "@/stores/modalStore";
import Modal from "../organisms/modal";
import ImageComponent from "../atoms/image";
import { MomentDto } from "@/types";
import ImageList from "../organisms/image-list";
import { devError, devLog } from "@/utils/logger";
import CommentSection from "./comment-section";
import { getUserId } from "@/stores/userStore";
import { deleteMoment, unlikeMoment, patchMoment } from "@/api/moments";
import { useMomentStore } from "@/stores/momentStore";
import { SpeechBubbleIcon, HeartIcon, OrangeHeartIcon } from "../icons/icons";
import { useToast } from "@/utils/toast";
import { useState, useEffect } from "react";
import Dropdown from "../organisms/dropdown";
import UserItem from "../organisms/user-item";
import { useRouter } from "next/navigation";
import { TEXT_LIMITS } from "@/utils/validation";
import { validateText } from "@/utils/validation";
import Loading from "@/app/loading";

const MomentDetailModal = () => {
  const { isOpen, selectedItem, close } = useMomentDetailStore();
  const [isLiking, setIsLiking] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editMomentType, setEditMomentType] = useState<
    "INFO" | "QUESTION" | "FREE"
  >("FREE");
  const [editError, setEditError] = useState("");
  const { success, error: showError } = useToast();
  // Store에서 모먼트 데이터 가져오기
  const {
    toggleLike,
    fetchMomentDetail,
    updateMoment,
    updateCommentCount,
    momentsByProgram,
  } = useMomentStore();
  const router = useRouter();

  // 모달에서 표시할 최신 모먼트 데이터
  const [currentMoment, setCurrentMoment] = useState<MomentDto | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // momentStore에서 해당 모먼트의 최신 commentCount 가져오기
  const getStoreCommentCount = () => {
    if (!displayMoment) return 0;

    const programMoments = momentsByProgram[displayMoment.programId] || [];
    const storeMoment = programMoments.find(
      (m) => m.momentId === displayMoment.id
    );
    return storeMoment?.commentCount || displayMoment.commentCount || 0;
  };

  // 모달이 열릴 때마다 최신 데이터 가져오기
  useEffect(() => {
    if (isOpen && selectedItem) {
      refreshMomentData();
    }
  }, [isOpen, selectedItem]);

  // 편집 모드 진입 시 초기값 설정
  useEffect(() => {
    if (isEditing && currentMoment) {
      setEditTitle(currentMoment.title || "");
      setEditContent(currentMoment.content || "");
      setEditMomentType(currentMoment.type || "FREE");
      setEditError("");
    }
  }, [isEditing, currentMoment]);

  // 드롭다운 외부 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      // 모달 외부 클릭은 Modal 컴포넌트에서 처리하므로 여기서는 무시
      if (target.closest('[role="dialog"]')) {
        if (!target.closest(".dropdown-container")) {
          setShowDropdown(false);
        }
      }
    };

    if (showDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showDropdown]);

  // 모달이 열릴 때와 닫힐 때 히스토리 관리
  useEffect(() => {
    if (isOpen && selectedItem) {
      // 모달이 열릴 때 현재 URL에 모달 상태를 추가
      const currentUrl = new URL(window.location.href);
      currentUrl.searchParams.set("modal", "moment-detail");
      currentUrl.searchParams.set("momentId", selectedItem.id.toString());

      // 히스토리에 새 엔트리 추가 (뒤로가기 시 모달이 닫히도록)
      window.history.pushState(
        { modal: "moment-detail", momentId: selectedItem.id },
        "",
        currentUrl.toString()
      );
    }
  }, [isOpen, selectedItem]);

  // 브라우저 뒤로가기/앞으로가기 처리
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      // 뒤로가기 시 모달 닫기
      if (isOpen) {
        close();
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isOpen, close]);

  // 라우터 변경 감지하여 모달 닫기 (App Router 방식)
  useEffect(() => {
    const handleRouteChange = () => {
      if (isOpen) {
        close();
      }
    };

    // pathname 변경 감지
    const currentPath = window.location.pathname;
    const checkPathChange = () => {
      if (window.location.pathname !== currentPath && isOpen) {
        close();
      }
    };

    // 주기적으로 pathname 체크 (더 정교한 방법이 필요하면 다른 방식 사용)
    const interval = setInterval(checkPathChange, 100);

    return () => {
      clearInterval(interval);
    };
  }, [isOpen, close]);

  // early return을 Hook 호출 이후로 이동
  devLog("MomentDetailModal render check:", {
    isOpen,
    selectedItem,
    deviceType:
      typeof window !== "undefined"
        ? window.innerWidth >= 1024
          ? "desktop"
          : "mobile"
        : "unknown",
  });

  if (!isOpen || !selectedItem) return null;

  // currentMoment가 있으면 그것을 사용, 없으면 selectedItem 사용
  const displayMoment = currentMoment || selectedItem;
  const imageUrls = displayMoment.imageUrls;
  const userId = Number(getUserId());
  const isAuthor = displayMoment.authorInfo?.id === userId;

  devLog("MomentDetailModal render:", { isOpen, selectedItem, currentMoment });

  // 현재 상태 결정 (currentMoment 우선)
  const currentLiked = displayMoment.liked ?? false;
  const currentLikeCount = displayMoment.likeCount ?? 0;

  // 모먼트 데이터 새로고침 함수
  const refreshMomentData = async () => {
    if (!selectedItem) return;

    setIsRefreshing(true);
    try {
      const userId = Number(getUserId());
      const freshMoment = await fetchMomentDetail(selectedItem.id, userId);
      if (freshMoment) {
        setCurrentMoment(freshMoment);
      }
    } catch (error) {
      devLog("모먼트 데이터 새로고침 실패:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // 댓글 이벤트 발생 시 모달 새로고침
  const handleCommentEvent = async () => {
    // CommentSection에서 이미 updateCommentCount를 호출하므로
    // 여기서는 단순히 모달의 데이터를 새로고침
    await refreshMomentData();
  };

  // 모달 닫기 함수 (히스토리 정리 포함)
  const handleClose = () => {
    // 모달이 열려있을 때만 히스토리 정리
    if (isOpen) {
      // 현재 URL에서 모달 관련 파라미터 제거
      const currentUrl = new URL(window.location.href);
      currentUrl.searchParams.delete("modal");
      currentUrl.searchParams.delete("momentId");

      // 히스토리 업데이트 (뒤로가기 시 모달이 다시 열리지 않도록)
      window.history.replaceState(null, "", currentUrl.toString());
    }
    close();
  };

  const handleDropdownSelect = async (option: string) => {
    if (option === "수정") {
      setIsEditing(true);
      setShowDropdown(false);
    } else if (option === "삭제") {
      if (confirm("정말로 이 모먼트를 삭제하시겠습니까?")) {
        try {
          const response = await deleteMoment({
            momentId: displayMoment.id,
            userId,
          });

          if (response.success) {
            success("모먼트가 성공적으로 삭제되었습니다.");

            // momentStore에서 모먼트 제거
            const { removeMoment } = useMomentStore.getState();
            removeMoment(displayMoment.id, displayMoment.programId);

            // 부드러운 데이터 업데이트를 위해 이벤트 발생
            window.dispatchEvent(
              new CustomEvent("momentDeleted", {
                detail: { programId: displayMoment.programId },
              })
            );

            // 모달 닫기
            close();
          } else {
            showError(response.error || "모먼트 삭제에 실패했습니다.");
          }
        } catch (error) {
          devLog("모먼트 삭제 오류:", error);
          showError("모먼트 삭제 중 오류가 발생했습니다.");
        }
      }
    }
    setShowDropdown(false);
  };

  const handleEdit = async () => {
    // 유효성 검사
    const titleValidation = validateText(
      editTitle,
      TEXT_LIMITS.MAX_TITLE_LENGTH,
      "제목"
    );

    const contentValidation = validateText(
      editContent,
      TEXT_LIMITS.MAX_CONTENT_LENGTH,
      "내용"
    );

    if (!titleValidation.isValid) {
      setEditError(titleValidation.error || "");
      return;
    }

    if (!contentValidation.isValid) {
      setEditError(contentValidation.error || "");
      return;
    }

    if (
      editTitle === displayMoment.title &&
      editContent === displayMoment.content &&
      editMomentType === displayMoment.type
    ) {
      setIsEditing(false);
      setEditError("");
      return;
    }

    try {
      setIsUpdating(true);
      const response = await patchMoment({
        momentId: displayMoment.id,
        title: editTitle,
        content: editContent,
        momentType: editMomentType,
      });

      if (response.success) {
        // momentStore에서 모먼트 업데이트
        updateMoment(displayMoment.id, {
          title: editTitle,
          content: editContent,
          type: editMomentType,
        });

        setIsEditing(false);
        setEditError("");
        await refreshMomentData();
        success("모먼트가 수정되었습니다.");
      } else {
        showError(response.error || "모먼트 수정에 실패했습니다.");
      }
    } catch (error) {
      showError("모먼트 수정에 실패했습니다.");
      devError("모먼트 수정 실패:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancelEdit = () => {
    setEditTitle(displayMoment.title || "");
    setEditContent(displayMoment.content || "");
    setEditMomentType(displayMoment.type || "FREE");
    setEditError("");
    setIsEditing(false);
  };

  const handleLike = async () => {
    if (isLiking) return;

    const wasLiked = currentLiked;

    devLog("handleLike 호출:", {
      momentId: selectedItem.id,
      userId,
      wasLiked,
      currentLiked,
      currentLikeCount,
      selectedItemLiked: selectedItem.liked,
      selectedItemLikeCount: selectedItem.likeCount,
    });

    try {
      setIsLiking(true);

      // momentStore의 toggleLike 사용
      await toggleLike(displayMoment.id, userId, displayMoment.programId);

      // 좋아요 후 모달 새로고침
      await refreshMomentData();

      success(wasLiked ? "좋아요가 취소되었습니다." : "좋아요를 눌렀습니다.");
    } catch (error) {
      showError("좋아요 처리에 실패했습니다.");
    } finally {
      setIsLiking(false);
    }
  };

  // momentType 옵션
  const momentTypeOptions = [
    { value: "INFO", label: "정보" },
    { value: "QUESTION", label: "질문" },
    { value: "FREE", label: "자유" },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      className="max-w-6xl max-h-[95vh] overflow-y-auto"
    >
      {(isRefreshing || isUpdating) && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">
              {isUpdating ? "수정 중..." : "업데이트 중..."}
            </p>
          </div>
        </div>
      )}
      <div className="flex flex-col h-[calc(100vh-130px)]">
        {/* 이미지가 있는 경우: 50:50 분할 */}
        {imageUrls.length > 0 ? (
          <div className="flex h-full">
            {/* 왼쪽 이미지 섹션 */}
            <div className="w-1/2 p-6 overflow-y-auto border-r">
              <div className="space-y-4">
                <ImageList
                  images={imageUrls}
                  direction="vertical"
                  type="momentOriginal"
                />
              </div>
            </div>

            {/* 오른쪽 정보 섹션 */}
            <div className="w-1/2 flex flex-col">
              {/* 모먼트 정보 */}
              <div className="px-5 pb-5 pt-2 flex-shrink-0">
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        카테고리
                      </label>
                      <select
                        value={editMomentType}
                        onChange={(e) => {
                          setEditMomentType(
                            e.target.value as "INFO" | "QUESTION" | "FREE"
                          );
                          if (editError) setEditError("");
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        {momentTypeOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value.length <= TEXT_LIMITS.MAX_TITLE_LENGTH) {
                            setEditTitle(value);
                            if (editError) setEditError("");
                          }
                        }}
                        className="w-full text-xl font-bold mb-4 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                        placeholder="제목을 입력하세요"
                      />
                      <div className="text-xs text-gray-500 text-right">
                        {editTitle.length}/{TEXT_LIMITS.MAX_TITLE_LENGTH}
                      </div>
                    </div>
                    <div>
                      <textarea
                        value={editContent}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value.length <= TEXT_LIMITS.MAX_CONTENT_LENGTH) {
                            setEditContent(value);
                            if (editError) setEditError("");
                          }
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                        rows={6}
                        placeholder="내용을 입력하세요"
                      />
                      <div className="text-xs text-gray-500 text-right">
                        {editContent.length}/{TEXT_LIMITS.MAX_CONTENT_LENGTH}
                      </div>
                    </div>
                    {editError && (
                      <div className="text-red-500 text-sm">{editError}</div>
                    )}
                    <div className="flex space-x-2">
                      <button
                        onClick={handleEdit}
                        disabled={
                          isUpdating ||
                          !editTitle.trim() ||
                          !editContent.trim() ||
                          !editMomentType ||
                          editTitle.length > TEXT_LIMITS.MAX_TITLE_LENGTH ||
                          editContent.length > TEXT_LIMITS.MAX_CONTENT_LENGTH
                        }
                        className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {isUpdating && (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        )}
                        <span>{isUpdating ? "수정 중..." : "저장"}</span>
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        disabled={isUpdating}
                        className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        취소
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 border-b border-gray-200">
                    <div className="text-xl font-bold mb-4">
                      {displayMoment.title}
                    </div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <UserItem
                          id={displayMoment.authorInfo?.id || 0}
                          handle={displayMoment.authorInfo?.handle || "작성자"}
                          profileImageUrl={
                            displayMoment.authorInfo?.profileImageUrl ||
                            "/default_profile.png"
                          }
                          introduction=""
                          size={40}
                          className="flex-shrink-0"
                        />
                      </div>
                      {isAuthor && (
                        <div className="relative dropdown-container">
                          <button
                            onClick={() => setShowDropdown(!showDropdown)}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                          >
                            <svg
                              className="w-5 h-5 text-gray-600"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                            </svg>
                          </button>
                          {showDropdown && (
                            <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                              <button
                                onClick={() => handleDropdownSelect("수정")}
                                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                              >
                                수정
                              </button>
                              <button
                                onClick={() => handleDropdownSelect("삭제")}
                                className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                              >
                                삭제
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* 모먼트 내용 */}
                    <div className="mb-4">
                      <p className="text-gray-800 whitespace-pre-wrap break-words">
                        {displayMoment.content}
                      </p>
                    </div>

                    {/* 통계 정보 */}
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <button
                        onClick={handleLike}
                        disabled={isLiking}
                        className="flex items-center gap-x-1 px-2 py-1 text-sm border border-orange-500 text-orange-500 rounded hover:bg-orange-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLiking && (
                          <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                        )}
                        {currentLiked ? (
                          <div className="w-4 h-4">
                            <OrangeHeartIcon />
                          </div>
                        ) : (
                          <div className="w-4 h-4">
                            <HeartIcon />
                          </div>
                        )}
                        <span>{currentLikeCount}</span>
                      </button>
                      {/* 댓글 헤더 */}
                      <div className="flex items-center gap-x-1 px-2 py-1 text-sm border border-orange-500 text-orange-500 rounded">
                        <div className="w-4 h-4">
                          <SpeechBubbleIcon />
                        </div>
                        <span className="font-medium">
                          {getStoreCommentCount()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 댓글 섹션 */}
              {!isEditing && (
                <div className="mt-1">
                  <CommentSection
                    momentId={displayMoment.id}
                    userId={userId}
                    programId={displayMoment.programId}
                    onCommentEvent={handleCommentEvent}
                  />
                </div>
              )}
            </div>
          </div>
        ) : (
          /* 이미지가 없는 경우: 정보 섹션만 전체 너비 */
          <div className="w-full flex flex-col h-full">
            {/* 모먼트 정보 */}
            <div className="p-6 border-b border-gray-200 flex-shrink-0">
              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      카테고리
                    </label>
                    <select
                      value={editMomentType}
                      onChange={(e) => {
                        setEditMomentType(
                          e.target.value as "INFO" | "QUESTION" | "FREE"
                        );
                        if (editError) setEditError("");
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      {momentTypeOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value.length <= TEXT_LIMITS.MAX_TITLE_LENGTH) {
                          setEditTitle(value);
                          if (editError) setEditError("");
                        }
                      }}
                      className="w-full text-xl font-bold mb-4 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="제목을 입력하세요"
                    />
                    <div className="text-xs text-gray-500 text-right">
                      {editTitle.length}/{TEXT_LIMITS.MAX_TITLE_LENGTH}
                    </div>
                  </div>
                  <div>
                    <textarea
                      value={editContent}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value.length <= TEXT_LIMITS.MAX_CONTENT_LENGTH) {
                          setEditContent(value);
                          if (editError) setEditError("");
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                      rows={6}
                      placeholder="내용을 입력하세요"
                    />
                    <div className="text-xs text-gray-500 text-right">
                      {editContent.length}/{TEXT_LIMITS.MAX_CONTENT_LENGTH}
                    </div>
                  </div>
                  {editError && (
                    <div className="text-red-500 text-sm">{editError}</div>
                  )}
                  <div className="flex space-x-2">
                    <button
                      onClick={handleEdit}
                      disabled={
                        isUpdating ||
                        !editTitle.trim() ||
                        !editContent.trim() ||
                        !editMomentType ||
                        editTitle.length > TEXT_LIMITS.MAX_TITLE_LENGTH ||
                        editContent.length > TEXT_LIMITS.MAX_CONTENT_LENGTH
                      }
                      className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      {isUpdating && (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      )}
                      <span>{isUpdating ? "수정 중..." : "저장"}</span>
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      disabled={isUpdating}
                      className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      취소
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6 pt-3">
                  <div className="text-xl font-bold mb-4">
                    {displayMoment.title}
                  </div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <UserItem
                        id={displayMoment.authorInfo?.id || 0}
                        handle={displayMoment.authorInfo?.handle || "작성자"}
                        profileImageUrl={
                          displayMoment.authorInfo?.profileImageUrl ||
                          "/default_profile.png"
                        }
                        introduction=""
                        size={40}
                        className="flex-shrink-0"
                      />
                    </div>
                    {isAuthor && (
                      <div className="relative dropdown-container">
                        <button
                          onClick={() => setShowDropdown(!showDropdown)}
                          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                          <svg
                            className="w-5 h-5 text-gray-600"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                          </svg>
                        </button>
                        {showDropdown && (
                          <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                            <button
                              onClick={() => handleDropdownSelect("수정")}
                              className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                              수정
                            </button>
                            <button
                              onClick={() => handleDropdownSelect("삭제")}
                              className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                            >
                              삭제
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 모먼트 내용 */}
                  <div className="mb-4">
                    <p className="text-gray-800 whitespace-pre-wrap break-words">
                      {displayMoment.content}
                    </p>
                  </div>

                  {/* 통계 정보 */}
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <button
                      onClick={handleLike}
                      disabled={isLiking}
                      className="flex items-center gap-x-1 px-2 py-1 text-sm border border-orange-500 text-orange-500 rounded hover:bg-orange-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLiking && (
                        <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                      )}
                      {currentLiked ? (
                        <div className="w-4 h-4">
                          <OrangeHeartIcon />
                        </div>
                      ) : (
                        <div className="w-4 h-4">
                          <HeartIcon />
                        </div>
                      )}
                      {currentLikeCount}
                    </button>
                    {/* 댓글 헤더 */}
                    <div className="flex items-center gap-x-1 px-2 py-1 text-sm border border-orange-500 text-orange-500 rounded">
                      <div className="w-4 h-4">
                        <SpeechBubbleIcon />
                      </div>
                      <span className="font-medium">
                        {getStoreCommentCount()}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 댓글 섹션 */}
            {!isEditing && (
              <div className="flex-1">
                <CommentSection
                  momentId={displayMoment.id}
                  userId={userId}
                  programId={displayMoment.programId}
                  onCommentEvent={handleCommentEvent}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default MomentDetailModal;
