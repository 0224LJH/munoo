"use client";

import { useEffect, useRef } from "react";
import Modal from "./modal";
import { useProgramDetailStore } from "@/stores/modalStore";
import ImageComponent from "@/components/atoms/image";
import Link from "next/link";
import ImageList from "./image-list";
import BoxedButton from "../atoms/boxed-button";
import { subscribeToProgram, unsubscribeFromProgram } from "@/api/programs";
import { getUserId } from "@/stores/userStore";
import {
  getUserSubscriptions,
  getUpdateSubscription,
  getOptimisticSubscribe,
  getOptimisticUnsubscribe,
  getRollbackSubscription,
  getSubscriptionLoadingState,
  useProgramStore,
} from "@/stores/programStore";
import {
  useHallStore,
  getHallFromStore,
  isHallLoading,
} from "@/stores/hallStore";
import { devLog } from "@/utils/logger";
import { useToast } from "@/utils/toast";
import ProgramDetailMap from "./program-detail-map";
import VideoComponent from "../atoms/video";
import { getApiUrl } from "@/utils/config";
import LinkButton from "../atoms/link-button";
import { useToastStore } from "@/stores/toastStore";
import { useRouter } from "next/navigation";

export default function ProgramDetailModal() {
  const { isOpen, selectedItem, close } = useProgramDetailStore();
  const success = useToastStore((state) => state.success);

  const { fetchHallDetail } = useHallStore();
  const updateSubscription = getUpdateSubscription();
  const optimisticSubscribe = getOptimisticSubscribe();
  const optimisticUnsubscribe = getOptimisticUnsubscribe();
  const rollbackSubscription = getRollbackSubscription();
  const { error: showError } = useToast();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const router = useRouter();

  // 공연장 정보 가져오기
  useEffect(() => {
    if (isOpen && selectedItem?.programDto.hallKopisId) {
      const hallKopisId = selectedItem.programDto.hallKopisId;
      const cachedHall = getHallFromStore(hallKopisId);

      if (!cachedHall && !isHallLoading(hallKopisId)) {
        fetchHallDetail(hallKopisId);
      }
    }
  }, [isOpen, selectedItem?.programDto.hallKopisId, fetchHallDetail]);

  if (!isOpen || !selectedItem) return null;

  const programId = selectedItem.programDto.id;
  const hallKopisId = selectedItem.programDto.hallKopisId;
  const isSubscribed = getUserSubscriptions().find(
    (subscription) => subscription.id === programId
  );
  const isLoading = getSubscriptionLoadingState(programId);
  const userId = Number(getUserId());
  const profileOwnerId = new URLSearchParams(window.location.search).get(
    "userId"
  );
  // 공연장 정보 가져오기
  const hall = hallKopisId ? getHallFromStore(hallKopisId) : null;
  const isHallLoadingState = hallKopisId ? isHallLoading(hallKopisId) : false;

  const handleSubscribeProgram = async () => {
    if (isLoading) return; // 이미 처리 중이면 중복 요청 방지

    const wasSubscribed = !!isSubscribed;

    try {
      // 1. 낙관적 업데이트 - 즉시 UI 변경
      optimisticSubscribe(programId, {
        id: programId,
        programGroupId: selectedItem.programDto.programGroupId,
        programGroupName: selectedItem.programDto.programGroupName,
        hallKopisId: selectedItem.programDto.hallKopisId,
        hallName: selectedItem.programDto.hallName,
        name: selectedItem.programDto.name,
        startDate: selectedItem.programDto.startDate,
        endDate: selectedItem.programDto.endDate,
        runtime: selectedItem.programDto.runtime,
        ageLimit: selectedItem.programDto.ageLimit,
        posterUrl: selectedItem.programDto.posterUrl,
        thumbnailUrl:
          selectedItem.programDto.thumbnailUrl ??
          selectedItem.programDto.posterUrl,
        artists: selectedItem.artists,
        infoImages: selectedItem.infoImages,
      });

      // 2. API 호출
      const response = await subscribeToProgram({
        programId,
        userId,
      });

      if (response.success) {
        // 3. 성공 시 로딩 상태 해제
        const { subscriptionLoadingStates } = useProgramStore.getState();
        const newLoadingStates = { ...subscriptionLoadingStates };
        delete newLoadingStates[programId];
        useProgramStore.setState({
          subscriptionLoadingStates: newLoadingStates,
        });

        success("프로그램을 구독했습니다.", {
          extraContent: (
            <div className="flex gap-2 mt-1">
              <div className="w-auto">
                <LinkButton
                  href={`/feed?programId=${programId}`}
                  buttonLabel="구독한 채널로 가기"
                  size="sm"
                  variant="filled"
                  color="orange"
                />
              </div>
            </div>
          ),
        });
        devLog("프로그램 구독 성공:", selectedItem.programDto.name);
      } else {
        // 4. 실패 시 롤백
        rollbackSubscription(programId, wasSubscribed);
        showError(response.error || "구독에 실패했습니다.");
        devLog("프로그램 구독 실패:", response.error);
      }
    } catch (error) {
      // 5. 에러 시 롤백
      rollbackSubscription(programId, wasSubscribed);
      showError("구독 중 오류가 발생했습니다.");
      devLog("프로그램 구독 중 오류 발생:", error);
    }
  };

  const handleUnsubscribeProgram = async () => {
    if (isLoading) return; // 이미 처리 중이면 중복 요청 방지

    const wasSubscribed = !!isSubscribed;

    try {
      // 1. 낙관적 업데이트 - 즉시 UI 변경
      optimisticUnsubscribe(programId);

      // 2. API 호출
      const response = await unsubscribeFromProgram({
        programId,
        userId,
      });

      if (response.success) {
        // 3. 성공 시 로딩 상태 해제
        const { subscriptionLoadingStates } = useProgramStore.getState();
        const newLoadingStates = { ...subscriptionLoadingStates };
        delete newLoadingStates[programId];
        useProgramStore.setState({
          subscriptionLoadingStates: newLoadingStates,
        });

        success("구독을 취소했습니다.");
        devLog("프로그램 구독 취소 성공:", selectedItem.programDto.name);

        // 구독 취소 이벤트 발생
        const subscriptionCancelledEvent = new CustomEvent(
          "subscriptionCancelled",
          {
            detail: { programId },
          }
        );
        window.dispatchEvent(subscriptionCancelledEvent);
      } else {
        // 4. 실패 시 롤백
        rollbackSubscription(programId, wasSubscribed);
        showError(response.error || "구독 취소에 실패했습니다.");
        devLog("프로그램 구독 취소 실패:", response.error);
      }
    } catch (error) {
      // 5. 에러 시 롤백
      rollbackSubscription(programId, wasSubscribed);
      showError("구독 취소 중 오류가 발생했습니다.");
      devLog("프로그램 구독 취소 중 오류 발생:", error);
    }
  };

  const programGroup = {
    DRAMA: "연극",
    DANCE_WESTERN: "무용(서양/한국무용)",
    DANCE_POPULAR: "대중무용",
    MUSIC_CLASSICAL: "서양음악(클래식)",
    MUSIC_KOREAN: "한국음악(국악)",
    MUSIC_POPULAR: "대중음악",
    COMPLEX: "복합",
    CIRCUS_MAGIC: "서커스/마술",
    MUSICAL: "뮤지컬",
    NONE: "없음",
  };
  const videoSrc = selectedItem.programDto.animatedPosterUrl
    ? getApiUrl(`/api/file/image/${selectedItem.programDto.animatedPosterUrl}`)
    : undefined;

  const handleFeedClick = () => {
    if (
      userId != null &&
      (profileOwnerId == null || Number(profileOwnerId) === userId)
    ) {
      router.push(`/feed?programId=${programId}`);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={close} className="max-w-6xl max-h-[90vh]">
      <div className="flex h-[calc(90vh-120px)]">
        {/* 왼쪽 이미지 섹션 - 독립적인 스크롤 영역 */}
        <div className="w-1/2 p-6 border-r">
          <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            <div className="space-y-4">
              <div className="w-full flex flex-col items-center justify-center">
                {videoSrc && (
                  <VideoComponent
                    ref={videoRef}
                    src={videoSrc}
                    autoPlay
                    muted
                    loop
                  />
                )}
                <ImageList images={selectedItem.infoImages.imageUrls} />
              </div>
            </div>
          </div>
        </div>

        {/* 오른쪽 정보 섹션 - 독립적인 스크롤 영역 */}
        <div className="w-1/2 p-7 pt-0">
          <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            {/* 구독 Button */}
            {userId != null &&
            (profileOwnerId == null || Number(profileOwnerId) === userId) ? (
              <div className="flex justify-end sticky top-0 bg-white pb-4 z-10">
                {isSubscribed ? (
                  <>
                    <BoxedButton
                      variant="outline"
                      color="orange"
                      size="sm"
                      onClick={handleFeedClick}
                      className="outline-orange-700"
                      disabled={isLoading}
                    >
                      <div className="flex items-center space-x-2">
                        {isLoading && (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        )}
                        <span>
                          {isLoading ? "처리 중..." : "피드에서 보기"}
                        </span>
                      </div>
                    </BoxedButton>
                    <BoxedButton
                      variant="filled"
                      color="orange"
                      size="sm"
                      onClick={handleUnsubscribeProgram}
                      className="outline-orange-700"
                      disabled={isLoading}
                    >
                      <div className="flex items-center space-x-2">
                        {isLoading && (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        )}
                        <span>
                          {isLoading ? "처리 중..." : "프로그램 구독 취소"}
                        </span>
                      </div>
                    </BoxedButton>
                  </>
                ) : (
                  <BoxedButton
                    variant="filled"
                    color="orange"
                    size="sm"
                    onClick={handleSubscribeProgram}
                    className="outline-orange-700"
                    disabled={isLoading}
                  >
                    <div className="flex items-center space-x-2">
                      {isLoading && (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      )}
                      <span>
                        {isLoading ? "처리 중..." : "프로그램 구독하기"}
                      </span>
                    </div>
                  </BoxedButton>
                )}
              </div>
            ) : (
              <div></div>
            )}

            <div className="space-y-6">
              {/* 프로그램 기본 정보 */}
              <div>
                <p className="text-gray-600 text-sm">
                  {selectedItem.programDto.programGroupName &&
                    programGroup[
                      selectedItem.programDto
                        .programGroupName as keyof typeof programGroup
                    ]}
                </p>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  {selectedItem.programDto.name}
                </h2>
              </div>

              {/* 프로그램 정보 */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">
                  프로그램 정보
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <div className="w-20 text-sm text-gray-500 font-medium">
                      공연기간
                    </div>
                    <div className="flex-1 text-sm text-gray-800">
                      {selectedItem.programDto.startDate} ~{" "}
                      {selectedItem.programDto.endDate}
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="w-20 text-sm text-gray-500 font-medium">
                      러닝타임
                    </div>
                    <div className="flex-1 text-sm text-gray-800">
                      {selectedItem.programDto.runtime
                        ? `${selectedItem.programDto.runtime}분`
                        : "-"}
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="w-20 text-sm text-gray-500 font-medium">
                      관람연령
                    </div>
                    <div className="flex-1 text-sm text-gray-800">
                      {selectedItem.programDto.ageLimit}
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="w-20 text-sm text-gray-500 font-medium">
                      공연장
                    </div>
                    <div className="flex-1 text-sm text-gray-800">
                      {selectedItem.programDto.hallName}
                    </div>
                  </div>
                </div>
              </div>

              {/* 아티스트 정보 */}
              {/* {selectedItem.artists && selectedItem.artists.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">
                    출연진
                  </h3>
                  <div className="space-y-2">
                    {selectedItem.artists.map((artist, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        {artist.profileImg && (
                          <ImageComponent
                            src={artist.profileImg}
                            alt={artist.name}
                            variant="thumbnail"
                            className="w-8 h-8 rounded-full"
                          />
                        )}
                        <span className="text-sm text-gray-800">
                          {artist.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )} */}

              {/* 공연장 시설 정보 */}
              {hallKopisId && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">
                    공연장 시설
                  </h3>
                  {isHallLoadingState ? (
                    <div className="flex items-center justify-center py-4">
                      <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="ml-2 text-sm text-gray-600">
                        공연장 정보를 불러오는 중...
                      </span>
                    </div>
                  ) : hall ? (
                    <>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        {hall.nolibang && (
                          <div className="flex items-center space-x-2">
                            <span className="text-green-600">✓</span>
                            <span>놀이방</span>
                          </div>
                        )}
                        {hall.suyu && (
                          <div className="flex items-center space-x-2">
                            <span className="text-green-600">✓</span>
                            <span>수유실</span>
                          </div>
                        )}
                        {hall.parkbarrier && (
                          <div className="flex items-center space-x-2">
                            <span className="text-green-600">✓</span>
                            <span>주차 배리어프리</span>
                          </div>
                        )}
                        {hall.restbarrier && (
                          <div className="flex items-center space-x-2">
                            <span className="text-green-600">✓</span>
                            <span>휴게실 배리어프리</span>
                          </div>
                        )}
                        {hall.runwbarrier && (
                          <div className="flex items-center space-x-2">
                            <span className="text-green-600">✓</span>
                            <span>통로 배리어프리</span>
                          </div>
                        )}
                        {hall.elevbarrier && (
                          <div className="flex items-center space-x-2">
                            <span className="text-green-600">✓</span>
                            <span>엘리베이터 배리어프리</span>
                          </div>
                        )}
                        {hall.parkinglot && (
                          <div className="flex items-center space-x-2">
                            <span className="text-green-600">✓</span>
                            <span>주차장</span>
                          </div>
                        )}
                        {!hall.nolibang &&
                          !hall.suyu &&
                          !hall.parkbarrier &&
                          !hall.restbarrier &&
                          !hall.runwbarrier &&
                          !hall.elevbarrier &&
                          !hall.parkinglot && (
                            <div className="col-span-2 text-gray-500 text-center py-2">
                              등록된 시설 정보가 없습니다.
                            </div>
                          )}
                      </div>
                      <div className="mt-4">
                        <ProgramDetailMap
                          name={hall.name}
                          lat={hall.latitude}
                          lng={hall.longitude}
                        />
                      </div>
                    </>
                  ) : (
                    <div className="text-gray-500 text-center py-2">
                      공연장 정보를 불러올 수 없습니다.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
