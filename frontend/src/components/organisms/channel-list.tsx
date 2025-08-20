import React, { useEffect } from "react";
import ImageComponent from "@/components/atoms/image";
import { ProgramSummaryDto } from "@/types";
import { UserSubscription } from "@/stores/programStore";
import styled from "styled-components";
import { devError, devLog } from "@/utils/logger";
import { getProgramDetail } from "@/api/programs";
import BoxedButton from "../atoms/boxed-button";
import Link from "next/link";
import { useProgramStore } from "@/stores/programStore";
import { useRouter } from "next/navigation";
import { useProgramDetailStore } from "@/stores/modalStore";
import ProgramDetailModal from "./program-detail-modal";

const ChannelListWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  height: 100%;
`;

interface ChannelListProps {
  subscribes: UserSubscription[] | ProgramSummaryDto[] | undefined;
  direction?: "horizontal" | "vertical" | "horizontal-feed";
  selectedProgramId?: number;
  onProgramSelect?: (programId: number) => void;
  className?: string;
  isCreateButtonable?: boolean;
  enableNavigation?: boolean; // 클릭 시 feed 페이지로 이동할지 여부
}

const ChannelList: React.FC<ChannelListProps> = ({
  subscribes,
  direction = "vertical",
  selectedProgramId,
  onProgramSelect,
  className = "",
  isCreateButtonable = false,
  enableNavigation = false,
}) => {
  // 실시간 구독 상태를 위해 store에서 직접 가져오기
  const { userSubscriptions } = useProgramStore();
  const router = useRouter();
  const { open } = useProgramDetailStore();

  // props로 받은 subscribes가 있으면 사용, 없으면 store에서 가져온 것 사용
  const currentSubscribes = subscribes || userSubscriptions;

  // 선택된 프로그램의 상세 정보를 가져오기
  useEffect(() => {
    if (selectedProgramId) {
      getProgramDetail(selectedProgramId);
    }
  }, [selectedProgramId]);

  const handleProgramClick = async (programId: number) => {
    devLog("ChannelList 클릭됨:", { programId, enableNavigation });

    if (enableNavigation) {
      // enableNavigation이 true면 프로그램 상세 모달 표시
      try {
        const res = await getProgramDetail(programId);
        if (res.success && res.data) {
          open(res.data);
        }
      } catch (err) {
        devLog("상세 정보 조회 실패", err);
      }
    } else if (onProgramSelect) {
      onProgramSelect(programId);
    }
  };

  return (
    <ChannelListWrapper className={`flex flex-1 gap-4 bg-gray-50 ${className}`}>
      {/* Navigation Items */}
      {!currentSubscribes || currentSubscribes.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-400">
          <div className="w-28 h-28"></div>
        </div>
      ) : (
        <ul
          className={`flex ${
            direction === "horizontal"
              ? "flex-row flex-wrap gap-4 justify-center lg:justify-start"
              : direction === "horizontal-feed"
              ? "flex-row ml-1 justify-start"
              : "flex-col space-y-4"
          } text-sm font-medium text-gray-500`}
          style={
            direction === "horizontal-feed"
              ? {
                  overflowX: "auto",
                  whiteSpace: "nowrap",
                  width: "100%",
                  paddingLeft: 0,
                }
              : undefined
          }
        >
          {currentSubscribes.map((program) => {
            const programId = program.id;

            // endDate가 있는지 확인하고 현재 날짜와 비교 (UserSubscription 타입인 경우에만)
            const isEndDatePassed =
              "endDate" in program && program.endDate
                ? new Date(program.endDate).getTime() <= new Date().getTime()
                : false;

            // 선택된 프로그램이면 활성화 (selectedProgramId가 undefined가 아닐 때만 비교)
            const isActive =
              selectedProgramId !== undefined &&
              selectedProgramId === programId;

            devLog(
              "ChannelList - programId:",
              programId,
              "selectedProgramId:",
              selectedProgramId,
              "isActive:",
              isActive
            );
            devLog("program", program);

            return (
              <li key={programId}>
                <button
                  className={`inline-flex items-center justify-center px-4 py-2.5 rounded-lg cursor-pointer transition-colors duration-200 ${
                    direction === "horizontal"
                      ? "w-32"
                      : direction === "horizontal-feed"
                      ? "w-24"
                      : "w-full"
                  } ${
                    isActive
                      ? "text-white bg-orange-400"
                      : isEndDatePassed
                      ? "opacity-50 bg-gray-200 hover:text-gray-900"
                      : "hover:text-gray-900 bg-gray-100 hover:bg-orange-100"
                  }`}
                  onClick={() => handleProgramClick(programId)}
                >
                  <div className="flex flex-col items-center gap-1 w-20">
                    <ImageComponent
                      src={program.thumbnailUrl}
                      alt={program.name || ""}
                      variant="channel"
                    />
                    <span className="text-xs w-full truncate">
                      {direction !== "horizontal-feed" && program.name}
                    </span>
                  </div>
                </button>
                {isCreateButtonable && (
                  <div className="flex justify-center">
                    <BoxedButton className="w-32 h-10 text-sm">
                      <Link href={`/profile/ticket/?programId=${program.id}`}>
                        <span>티켓 만들기</span>
                      </Link>
                    </BoxedButton>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <ProgramDetailModal />
    </ChannelListWrapper>
  );
};

export default ChannelList;
