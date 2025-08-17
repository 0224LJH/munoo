import MomentItem from "./moment-item";
import styled from "styled-components";
import { ReadMomentResponse } from "@/types/moment";

const MomentListWrapper = styled.div`
  column-count: 2;
  column-gap: 0.5rem;
  width: 100%;

  /* 반응형 컬럼 수 조정 */
  @media (min-width: 640px) {
    column-count: 1;
  }

  @media (min-width: 768px) {
    column-count: 2;
  }

  @media (min-width: 1024px) {
    column-count: 2;
  }

  @media (min-width: 1280px) {
    column-count: 3;
  }
`;

const MomentItemContainer = styled.div`
  break-inside: avoid;
  margin-bottom: 1rem;
  display: block;
`;

export default function MomentList({
  programId,
  category,
  moments,
}: {
  programId?: number;
  category?: string;
  moments?: ReadMomentResponse[];
}) {
  // moments prop이 전달되면 그것을 사용, 없으면 빈 배열 반환
  const displayMoments = moments || [];

  return (
    <MomentListWrapper>
      {displayMoments.map((moment) => (
        <MomentItemContainer key={moment.momentId}>
          <MomentItem moment={moment} />
        </MomentItemContainer>
      ))}
    </MomentListWrapper>
  );
}
