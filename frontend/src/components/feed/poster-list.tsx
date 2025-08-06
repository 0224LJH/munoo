import ImageList, { ImageListProps } from "@/components/organisms/image-list";
import ImageComponent from "../atoms/image";
import { mockPrograms } from "@/data/mock-program-data";
import { mockHalls } from "@/data/mock-hall-data";
import { useProgramDetailStore } from "@/stores/modalStore";
import { Subscribe } from "@/types/common";
import styled from "styled-components";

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

const PosterContainer = styled.div`
  position: relative;
  cursor: pointer;

  &:hover ${Overlay} {
    opacity: 1;
  }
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
  isSelected: boolean;
  position: "top" | "center" | "bottom";
}>`
  position: absolute;
  width: 100%;
  max-width: 300px;
  transition: all 0.3s ease;
  cursor: pointer;
  z-index: ${(props) =>
    props.isSelected ? 3 : props.position === "top" ? 1 : 2};
  top: ${(props) => {
    if (props.isSelected) return "50%";
    if (props.position === "top") return "20%";
    return "80%";
  }};
  left: 50%;
  transform: ${(props) => {
    const baseTransform = "translate(-50%, -50%)";
    const scale = props.isSelected ? "scale(1)" : "scale(0.85)";
    const translateY = props.isSelected
      ? ""
      : props.position === "top"
      ? "translateY(-60px)"
      : "translateY(60px)";
    return `${baseTransform} ${scale} ${translateY}`;
  }};
  opacity: ${(props) => (props.isSelected ? 1 : 0.6)};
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
  isSelected = true,
}: {
  programId: number;
  direction?: "horizontal" | "vertical";
  onClick?: () => void;
  isSelected?: boolean;
}) {
  const { open } = useProgramDetailStore();
  const program = mockPrograms.find((program) => program.id === programId);
  const hall = mockHalls.find((hall) => hall.id === program?.hall_id);

  if (!program) {
    return null;
  }

  const handleDetailClick = () => {
    const programDetail = {
      id: program.id,
      kopisId: program.kopis_id,
      groupId: program.group_id,
      hallId: program.hall_id,
      name: program.name,
      startDate: program.start_date,
      endDate: program.end_date,
      runtime: program.runtime,
      ageLimit: program.age_limit,
      posterUrl: program.poster_url,
      thumbnailUrl: program.thumbnail_url,
      group: { id: program.group_id, name: "프로그램 그룹" },
      hall: {
        id: program.hall_id,
        name: hall?.name || "공연장",
        kopisId: "",
        seatscale: 0,
        address: hall?.address || "",
        coordinate: { latitude: 0, longitude: 0 },
        nolibang: false,
        suyu: false,
        parkbarrier: false,
        restbarrier: false,
        runwbarrier: false,
        elevbarrier: false,
        parkinglot: false,
      },
      infoImgs: [],
      artists: [],
    };

    open(programDetail);
  };

  // horizontal 방향일 때는 row 방향으로 정렬하고 오버레이 없이 렌더링
  if (direction === "horizontal") {
    return (
      <div className="flex flex-row items-center gap-4">
        <div className="w-32 h-48">
          <ImageComponent
            variant="preview"
            src={program.poster_url || "/test-poster.png"}
            alt={`poster-${programId}`}
            className="w-full h-full object-cover rounded-lg"
          />
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="font-bold text-lg">{program.name}</h3>
          <p className="text-sm text-gray-600">
            {program.start_date} ~ {program.end_date}
          </p>
          <p className="text-sm text-gray-600">
            공연장: {hall?.name || `공연장 ID: ${program.hall_id}`}
          </p>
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
    <PosterContainer onClick={onClick}>
      <div className="w-full">
        <ImageComponent
          variant="preview"
          src={program.poster_url || "/test-poster.png"}
          alt={`poster-${programId}`}
          className="w-full h-auto relative object-cover rounded-lg"
        />
      </div>

      {isSelected && (
        <Overlay>
          <ProgramInfo>
            <ProgramName>{program.name}</ProgramName>
            <ProgramDate>
              {program.start_date} ~ {program.end_date}
            </ProgramDate>
            <ProgramHall>
              공연장: {hall?.name || `공연장 ID: ${program.hall_id}`}
            </ProgramHall>
          </ProgramInfo>
          <DetailButton onClick={handleDetailClick}>상세보기</DetailButton>
        </Overlay>
      )}
    </PosterContainer>
  );
}

// 메인 PosterList 컴포넌트
export default function PosterList({
  id,
  direction = "vertical",
  userSubscribes,
  selectedProgramId,
  onProgramSelect,
}: {
  id: number;
  direction?: "horizontal" | "vertical";
  userSubscribes?: Subscribe[];
  selectedProgramId?: number;
  onProgramSelect?: (programId: number) => void;
}) {
  const handleWheel = (event: React.WheelEvent) => {
    if (!userSubscribes || !selectedProgramId || !onProgramSelect) return;

    event.preventDefault();

    const currentIndex = userSubscribes.findIndex(
      (sub) => sub.programId === selectedProgramId
    );

    if (currentIndex === -1) return;

    // 휠을 위로 스크롤하면 이전 프로그램으로
    if (event.deltaY < 0 && currentIndex > 0) {
      onProgramSelect(userSubscribes[currentIndex - 1].programId);
    }
    // 휠을 아래로 스크롤하면 다음 프로그램으로
    else if (event.deltaY > 0 && currentIndex < userSubscribes.length - 1) {
      onProgramSelect(userSubscribes[currentIndex + 1].programId);
    }
  };
  // userSubscribes가 없으면 기존 방식으로 단일 포스터만 렌더링
  if (!userSubscribes || !selectedProgramId) {
    return (
      <SinglePoster programId={id} direction={direction} isSelected={true} />
    );
  }

  // vertical 방향일 때는 selectedProgramId 앞뒤로 하나씩만 겹쳐서 표시
  if (direction === "vertical") {
    const currentIndex = userSubscribes.findIndex(
      (sub) => sub.programId === selectedProgramId
    );
    const startIndex = Math.max(0, currentIndex - 1);
    const endIndex = Math.min(userSubscribes.length, currentIndex + 2);
    const displaySubscribes = userSubscribes.slice(startIndex, endIndex);

    return (
      <PosterWrapper onWheel={handleWheel}>
        {displaySubscribes.map((subscribe, index) => {
          const isSelected = subscribe.programId === selectedProgramId;
          const position =
            index === 0 ? "top" : index === 1 ? "center" : "bottom";

          return (
            <StackedPoster
              key={subscribe.programId}
              isSelected={isSelected}
              position={position}
              onClick={() => onProgramSelect?.(subscribe.programId)}
            >
              <SinglePoster
                programId={subscribe.programId}
                direction={direction}
                isSelected={isSelected}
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
      {userSubscribes.map((subscribe) => (
        <SinglePoster
          key={subscribe.programId}
          programId={subscribe.programId}
          direction={direction}
          isSelected={false}
        />
      ))}
    </HorizontalWrapper>
  );
}
