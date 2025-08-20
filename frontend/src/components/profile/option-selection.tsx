"use client";

import { useState } from "react";
import BoxedButton from "../atoms/boxed-button";

type OptionType = "notification" | "participation" | "moment" | "ticketbook";

interface OptionSelectionProps {
  onNotificationClick?: () => void;
  onParticipationClick?: () => void;
  onMomentClick?: () => void;
  onTicketBookClick?: () => void;
  defaultActive?: OptionType; // 기본 활성화 옵션
  activeOption?: OptionType; // 외부에서 제어하는 경우
  onActiveChange?: (option: OptionType) => void; // 활성 상태 변경 콜백
  isOwnProfile?: boolean; // 본인 프로필 여부
}

export default function OptionSelection({
  onNotificationClick,
  onParticipationClick,
  onMomentClick,
  onTicketBookClick,
  defaultActive = "ticketbook", // 기본값을 티켓북으로 설정
  activeOption,
  onActiveChange,
  isOwnProfile = true, // 기본값을 true로 설정
}: OptionSelectionProps) {
  // 내부 상태 (외부에서 activeOption을 제공하지 않는 경우 사용)
  const [internalActive, setInternalActive] =
    useState<OptionType>(defaultActive);

  // 실제 활성 상태 (외부 제어 우선)
  const currentActive = activeOption ?? internalActive;

  const handleOptionClick = (option: OptionType, callback?: () => void) => {
    // 활성 상태 업데이트
    if (activeOption === undefined) {
      setInternalActive(option);
    }
    onActiveChange?.(option);

    // 기존 콜백 실행
    callback?.();
  };

  return (
    <div className="flex space-x-8 w-full px-8 py-2">
      {/* 티켓북 카드 */}
      <BoxedButton
        color={currentActive === "ticketbook" ? "orange" : "dark"}
        variant="outline"
        size="lg"
        onClick={() => handleOptionClick("ticketbook", onTicketBookClick)}
        className="flex-1 text-center border-none py-6 min-h-[60px] rounded-xl"
      >
        <div className="text-2xl font-bold">티켓북</div>
      </BoxedButton>

      {/* 알림 카드 - 본인 프로필에서만 표시 */}
      {isOwnProfile && (
        <BoxedButton
          color={currentActive === "notification" ? "orange" : "dark"}
          variant="outline"
          size="lg"
          onClick={() => handleOptionClick("notification", onNotificationClick)}
          className="flex-1 text-center border-none py-6 min-h-[60px] rounded-xl"
        >
          <div className="text-2xl font-bold">알림</div>
        </BoxedButton>
      )}

      {/* 참여 카드 */}
      <BoxedButton
        color={currentActive === "participation" ? "orange" : "dark"}
        variant="outline"
        size="lg"
        onClick={() => handleOptionClick("participation", onParticipationClick)}
        className="flex-1 text-center border-none py-6 min-h-[60px] rounded-xl"
      >
        <div className="text-2xl font-bold">구독</div>
      </BoxedButton>

      {/* 모먼트 카드 */}
      <BoxedButton
        color={currentActive === "moment" ? "orange" : "dark"}
        variant="outline"
        size="lg"
        onClick={() => handleOptionClick("moment", onMomentClick)}
        className="flex-1 text-center border-none py-6 min-h-[60px] rounded-xl"
      >
        <div className="text-2xl font-bold">모먼트</div>
      </BoxedButton>
    </div>
  );
}
