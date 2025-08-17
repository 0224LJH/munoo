import ImageComponent from "../atoms/image";
import { useProgramDetailStore } from "@/stores/modalStore";
import { ProgramSummaryDto, ProgramDetailResponse } from "@/types";
import { UserSubscription } from "@/stores/programStore";
import { getProgramDetail } from "@/api/programs";
import styled from "styled-components";
import { useState, useEffect, memo, useRef } from "react";
import { devError, devLog } from "@/utils/logger";
import VideoComponent from "../atoms/video";
import { getApiUrl } from "@/utils/config";
import Loading from "@/app/loading";

const Overlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 1rem;
  opacity: 0;
  transition: opacity 0.3s ease;
  border-radius: 0.5rem;
  pointer-events: none;
`;

const PosterContainer = styled.div<{ $isInactive?: boolean }>`
  position: relative;
  cursor: pointer;
  filter: ${(props) => (props.$isInactive ? "grayscale(20%)" : "none")};

  &:hover ${Overlay} {
    opacity: 1;
  }

  ${(props) =>
    props.$isInactive &&
    `
    &::after {
      content: '만료';
      position: absolute;
      top: 8px;
      right: 8px;
      background: #ff6b35;
      color: white;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 0.7rem;
      font-weight: bold;
      pointer-events: none;
    }
  `}
`;

const ProgramInfo = styled.div`
  text-align: center;
  margin-bottom: 1rem;
`;

const ProgramName = styled.h3`
  font-size: 1.1rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
`;

const ProgramDate = styled.p`
  font-size: 0.9rem;
  margin-bottom: 0.3rem;
`;

const ProgramHall = styled.p`
  font-size: 0.9rem;
  margin-bottom: 1rem;
`;

const DetailButton = styled.button`
  background: #ff6b35;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 0.25rem;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background-color 0.2s ease;
  pointer-events: auto;

  &:hover {
    background: #e55a2b;
  }
`;

const PosterWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  height: 500px;
  width: 100%;
  max-width: 300px;
  cursor: pointer;
`;

const StackedPoster = styled.div<{
  $isSelected: boolean;
  position: "top" | "center" | "bottom";
}>`
  position: absolute;
  width: 100%;
  max-width: 300px;
  transition: all 0.3s ease;
  cursor: pointer;
  z-index: ${(props) =>
    props.$isSelected ? 3 : props.position === "top" ? 1 : 2};
  top: ${(props) => {
    if (props.$isSelected) return "50%";
    if (props.position === "top") return "20%";
    return "80%";
  }};
  left: 50%;
  transform: ${(props) => {
    const baseTransform = "translate(-50%, -50%)";
    const scale = props.$isSelected ? "scale(1)" : "scale(0.85)";
    const translateY = props.$isSelected
      ? ""
      : props.position === "top"
      ? "translateY(-60px)"
      : "translateY(60px)";
    return `${baseTransform} ${scale} ${translateY}`;
  }};
  opacity: ${(props) => (props.$isSelected ? 1 : 0.6)};
`;

const HorizontalWrapper = styled.div`
  display: flex;
  flex-direction: row;
  gap: 1rem;
  flex-wrap: wrap;
  justify-content: center;
`;

// 단일 포스터 컴포넌트
function SinglePoster({
  programId,
  direction = "vertical",
  onClick,
  $isSelected = true,
  $isInactive = false,
}: {
  programId: number;
  direction?: "horizontal" | "vertical";
  onClick?: () => void;
  $isSelected?: boolean;
  $isInactive?: boolean;
}) {
  const { open } = useProgramDetailStore();
  const [programDetail, setProgramDetail] =
    useState<ProgramDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const fetchProgramDetail = async () => {
      try {
        const response = await getProgramDetail(programId);
        if (response.success && response.data) {
          setProgramDetail(response.data);
        }
      } catch (error) {
        devError("프로그램 상세 정보 조회 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProgramDetail();
  }, [programId]);

  const handleDetailClick = () => {
    if (programDetail) {
      open(programDetail);
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  if (!programDetail) {
    return <div>프로그램 정보를 찾을 수 없습니다.</div>;
  }
  devLog("poster-list", programDetail);
  const { programDto } = programDetail;

  if (!programDto) {
    return <div>프로그램 정보를 찾을 수 없습니다.</div>;
  }

  const videoSrc = programDto.animatedPosterUrl
    ? getApiUrl(`/api/file/image/${programDto.animatedPosterUrl}`)
    : undefined;

  // horizontal 방향일 때는 row 방향으로 정렬하고 오버레이 없이 렌더링
  if (direction === "horizontal") {
    return (
      <div className={`flex flex-row items-center gap-4 relative`}>
        <div className="w-32 h-48 relative">
          <ImageComponent
            variant="thumbnail"
            src={programDto.posterUrl}
            alt={`poster-${programId}`}
            className={`w-full h-full object-cover rounded-lg ${
              $isInactive ? "grayscale" : ""
            }`}
          />
          {$isInactive && (
            <div className="absolute top-2 right-2 bg-orange-500 text-white px-2 py-1 rounded text-xs font-bold">
              만료
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-bold text-lg">{programDto.name}</h3>
          <p className="text-sm text-gray-600">
            {programDto.startDate} ~ {programDto.endDate}
          </p>
          <p className="text-sm text-gray-600">공연장: {programDto.hallName}</p>
          <button
            onClick={handleDetailClick}
            className="bg-orange-500 text-white px-4 py-2 rounded text-sm hover:bg-orange-600 transition-colors"
          >
            상세보기
          </button>
        </div>
      </div>
    );
  }

  // vertical 방향일 때는 기존 오버레이 방식
  return (
    <PosterContainer onClick={onClick} $isInactive={$isInactive}>
      <div className="w-full relative">
        {videoSrc && $isSelected ? (
          <VideoComponent
            ref={videoRef}
            src={videoSrc}
            autoPlay={true}
            loop
            muted
            playsInline
            preload="metadata"
            className="w-full h-auto object-cover rounded-lg"
          />
        ) : (
          <ImageComponent
            variant="original"
            src={programDto.posterUrl}
            alt={`poster-${programId}`}
            width={400}
            className="w-full h-auto relative object-cover rounded-lg"
          />
        )}
      </div>

      {$isSelected && (
        <Overlay>
          <ProgramInfo>
            <ProgramName>{programDto.name}</ProgramName>
            <ProgramDate>
              {programDto.startDate} ~ {programDto.endDate}
            </ProgramDate>
            <ProgramHall>공연장: {programDto.hallName}</ProgramHall>
          </ProgramInfo>
          <DetailButton onClick={handleDetailClick}>상세보기</DetailButton>
        </Overlay>
      )}
    </PosterContainer>
  );
}

// 메인 PosterList 컴포넌트
const PosterList = memo(function PosterList({
  id,
  direction = "vertical",
  userSubscribes,
  selectedProgramId,
  onProgramSelect,
  isInactiveProgram = false,
}: {
  id: number;
  direction?: "horizontal" | "vertical";
  userSubscribes?: (ProgramSummaryDto | UserSubscription)[];
  selectedProgramId?: number;
  onProgramSelect?: (programId: number) => void;
  isInactiveProgram?: boolean;
}) {
  const handleWheel = (event: React.WheelEvent) => {
    if (!userSubscribes || !selectedProgramId || !onProgramSelect) return;

    event.preventDefault();

    const currentIndex = userSubscribes.findIndex(
      (program) => program.id === selectedProgramId
    );

    if (currentIndex === -1) return;

    // 휠을 위로 스크롤하면 이전 프로그램으로
    if (event.deltaY < 0 && currentIndex > 0) {
      onProgramSelect(userSubscribes[currentIndex - 1].id);
    }
    // 휠을 아래로 스크롤하면 다음 프로그램으로
    else if (event.deltaY > 0 && currentIndex < userSubscribes.length - 1) {
      onProgramSelect(userSubscribes[currentIndex + 1].id);
    }
  };
  // userSubscribes가 없으면 기존 방식으로 단일 포스터만 렌더링
  if (!userSubscribes || !selectedProgramId) {
    return (
      <SinglePoster programId={id} direction={direction} $isSelected={true} />
    );
  }

  // 비활성화된 프로그램을 식별하는 함수
  const isProgramInactive = (program: ProgramSummaryDto | UserSubscription) => {
    if ("endDate" in program) {
      const endDate = new Date(program.endDate);
      const now = new Date();
      const diffDays =
        (endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return diffDays <= 0;
    }
    return false;
  };

  // vertical 방향일 때는 selectedProgramId 앞뒤로 하나씩만 겹쳐서 표시
  if (direction === "vertical") {
    const currentIndex = userSubscribes.findIndex(
      (program) => program.id === selectedProgramId
    );
    const startIndex = Math.max(0, currentIndex - 1);
    const endIndex = Math.min(userSubscribes.length, currentIndex + 2);
    const displayPrograms = userSubscribes.slice(startIndex, endIndex);

    return (
      <PosterWrapper onWheel={handleWheel}>
        {displayPrograms.map((program, index) => {
          const $isSelected = program.id === selectedProgramId;
          const $isInactive = isProgramInactive(program);
          const position =
            index === 0 ? "top" : index === 1 ? "center" : "bottom";

          return (
            <StackedPoster
              key={program.id}
              $isSelected={$isSelected}
              position={position}
              onClick={() => onProgramSelect?.(program.id)}
            >
              <SinglePoster
                programId={program.id}
                direction={direction}
                $isSelected={$isSelected}
                $isInactive={$isInactive}
              />
            </StackedPoster>
          );
        })}
      </PosterWrapper>
    );
  }

  // horizontal 방향일 때는 모든 userSubscribes
  return (
    <HorizontalWrapper>
      {userSubscribes.map((program) => {
        const $isInactive = isProgramInactive(program);
        return (
          <SinglePoster
            key={program.id}
            programId={program.id}
            direction={direction}
            $isSelected={false}
            $isInactive={$isInactive}
          />
        );
      })}
    </HorizontalWrapper>
  );
});

export default PosterList;
