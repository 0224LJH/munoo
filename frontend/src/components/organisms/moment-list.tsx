import { mockMoments } from "@/data/mock-moments-data";
import MomentItem from "./moment-item";
import styled from "styled-components";

const MomentListWrapper = styled.div`
  display: flex;
  flex-direction: row;
  gap: 1rem;
  overflow: visible;
  flex-wrap: wrap;
  justify-content: flex-start;
  width: 100%;
`;

export default function MomentList({
  programId,
  category,
  moments,
}: {
  programId: number;
  category?: string;
  moments?: any[];
}) {
  // moments prop이 전달되면 그것을 사용, 아니면 기존 로직 사용
  const displayMoments =
    moments ||
    mockMoments.filter(
      (moment) =>
        moment.program_id === programId &&
        (category === undefined ||
          category === "all" ||
          moment.category === category)
    );

  return (
    <MomentListWrapper>
      {displayMoments.map((moment) => (
        <MomentItem key={moment.id} moment={moment} />
      ))}
    </MomentListWrapper>
  );
}
